import { Chess } from 'chess.js'
import { Readable } from 'node:stream'
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import { createZstdDecompress } from 'node:zlib'
import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/** Fichier public des puzzles de Lichess, sous licence CC0. */
const SOURCE = 'https://database.lichess.org/lichess_db_puzzle.csv.zst'
/** Popularité minimale d'un puzzle, sur une échelle de Lichess qui va jusqu'à 100. */
const MINIMUM_POPULARITY = 85
/** Nombre de tranches de classement, de 200 points chacune, à partir de 600. */
const BANDS = 10
/** Nombre de puzzles enregistrés à la fois. */
const BATCH = 500

/**
 * Importe une sélection des puzzles de Lichess.
 * En garde autant pour chaque thème et chaque tranche de 200 points, de 600 à 2600.
 * Peut être relancée. Un puzzle déjà présent n'est pas ajouté deux fois.
 *
 * @command docker compose exec app node ace puzzles:import
 * @option --file=puzzles.csv.zst Fichier déjà téléchargé, à la place du téléchargement
 * @option --per-band=50 Puzzles par thème et par tranche, 100 par défaut
 */
export default class PuzzlesImport extends BaseCommand {
  static commandName = 'puzzles:import'
  static description = 'Import a selection of the Lichess puzzles'
  static options: CommandOptions = { startApp: true }

  /** Fichier local à lire, à la place du téléchargement. */
  @flags.string({ description: 'Local .csv.zst file, instead of the download' })
  declare file: string

  /** Nombre de puzzles voulus pour chaque thème et chaque tranche. */
  @flags.number({ description: 'Puzzles for each theme and rating band', default: 100 })
  declare perBand: number

  /** Télécharge le fichier de Lichess, lu au fur et à mesure. */
  private async download() {
    const response = await fetch(SOURCE)
    if (!response.ok) throw new Error(`${SOURCE} answered ${response.status}`)
    return Readable.fromWeb(response.body as any)
  }

  /**
   * Lit le fichier ligne par ligne et s'arrête dès que chaque thème a assez de puzzles.
   * Le fichier commence un coup trop tôt : le premier coup, celui de l'adversaire, est joué avant d'enregistrer la position.
   */
  async run() {
    const { tryMove } = await import('#services/chess/position')
    const { ADVERSARY_THEMES, PUZZLE_THEMES } = await import('#services/puzzles')
    const { default: db } = await import('@adonisjs/lucid/services/db')

    const themes = [...new Set([...PUZZLE_THEMES, ...Object.values(ADVERSARY_THEMES).flat()])]
    const missing = new Map<string, number>(
      themes.flatMap((theme) =>
        Array.from({ length: BANDS }, (_, band) => [`${theme}:${band}`, this.perBand] as const)
      )
    )

    const source = this.file ? createReadStream(this.file) : await this.download()
    const plain = source.pipe(createZstdDecompress())
    const lines = createInterface({ input: plain })

    let batch: Record<string, unknown>[] = []
    let total = 0
    /** Enregistre les puzzles en attente. */
    const save = async () => {
      if (!batch.length) return
      await db.table('puzzles').knexQuery.insert(batch).onConflict('lichess_id').ignore()
      total += batch.length
      batch = []
    }

    for await (const line of lines) {
      const [id, fen, moves, ratingText, , popularity, , themeText] = line.split(',')
      const band = Math.floor((Number(ratingText) - 600) / 200)
      if (!themeText || band < 0 || band >= BANDS || Number(popularity) < MINIMUM_POPULARITY) {
        continue
      }
      const all = themeText.split(' ')
      const wanted = all.filter((theme) => (missing.get(`${theme}:${band}`) ?? 0) > 0)
      if (!wanted.length) continue

      const [first, ...solution] = moves.split(' ')
      const chess = new Chess(fen)
      if (!tryMove(chess, first)) continue
      batch.push({
        lichess_id: id,
        fen: chess.fen(),
        last_move: first,
        moves: JSON.stringify(solution),
        rating: Number(ratingText),
        popularity: Number(popularity),
        themes: all,
      })
      for (const theme of all) {
        const key = `${theme}:${band}`
        if (missing.has(key)) missing.set(key, missing.get(key)! - 1)
      }
      if (batch.length >= BATCH) await save()
      if ([...missing.values()].every((count) => count <= 0)) break
    }
    await save()
    source.destroy()
    this.logger.success(`${total} puzzles`)
  }
}
