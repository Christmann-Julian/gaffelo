import env from '#start/env'
import { args, BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Cherche l'adversaire principal d'un joueur, sans rien enregistrer.
 * Sert à essayer les règles de détection sur de vraies parties. Affiche les erreurs de chaque partie, puis la jauge de chaque adversaire.
 * Les parties viennent d'Internet et passent par Stockfish.
 *
 * @command docker compose exec app node ace analyze <pseudo>
 * @option --platform=chess_com Site du joueur, « lichess » par défaut
 * @option --games=50 Nombre de parties, 20 par défaut
 */
export default class Analyze extends BaseCommand {
  static commandName = 'analyze'
  static description = 'Name the adversary of a player, without saving anything'
  static options: CommandOptions = { startApp: true }

  /** Pseudo du joueur. */
  @args.string({ description: 'Username' })
  declare username: string

  /** Site où chercher ses parties. */
  @flags.string({ description: 'lichess or chess_com', default: 'lichess' })
  declare platform: 'lichess' | 'chess_com'

  /** Nombre de parties à relire, en partant des plus récentes. */
  @flags.number({ description: 'Number of games', default: 20 })
  declare games: number

  /** Télécharge les parties, les analyse avec plusieurs moteurs à la fois et affiche le résultat. */
  async run() {
    const { platformClient } = await import('#services/platforms/index')
    const { Stockfish } = await import('#services/engine/stockfish')
    const { evaluateGame } = await import('#services/engine/evaluate_game')
    const { detectMoments } = await import('#services/detection/index')
    const { computeGauges, mainAdversary } = await import('#services/gauge/gauge')

    const games = await platformClient(this.platform).latestGames(this.username, this.games)
    this.logger.info(`${games.length} games`)
    const queue = [...games]
    const found: { adversary: any; loss: number }[][] = []
    const started = Date.now()

    /** Un moteur, qui prend les parties une à une jusqu'à la dernière. */
    const work = async () => {
      const engine = new Stockfish(env.get('STOCKFISH_PATH'))
      await engine.start()
      for (let game = queue.shift(); game; game = queue.shift()) {
        const { game: evaluated } = await evaluateGame(engine, game, env.get('ENGINE_NODES'))
        const missed = detectMoments(evaluated).filter((moment) => moment.kind === 'missed')
        found.push(
          missed
            .filter((moment) => moment.adversary)
            .map((moment) => ({
              adversary: moment.adversary,
              loss: moment.winBefore - moment.winAfter,
            }))
        )
        const names = missed.map(
          (moment) => `${Math.floor(moment.ply / 2) + 1}:${moment.adversary ?? '-'}`
        )
        this.logger.info(`${game.opponentName}: ${names.join(' ') || 'no mistake'}`)
      }
      engine.stop()
    }
    await Promise.all(Array.from({ length: env.get('ENGINE_PROCESSES') }, work))

    const gauges = computeGauges(found)
    const table = this.ui.table().head(['Adversary', 'Games', 'Winning chances lost'])

    for (const [name, { count, loss }] of Object.entries(gauges)) {
      table.row([name, String(count), loss.toFixed(0)])
    }

    table.render()
    this.logger.success(
      `Main adversary: ${mainAdversary(gauges, games.length) ?? 'none'}, in ${((Date.now() - started) / 1000).toFixed(0)} s`
    )
  }
}
