import { Chess, type Move } from 'chess.js'
import { MISTAKE_THRESHOLD } from './types.js'
import { bookOpening } from '#services/chess/book'
import type { StoredEvaluations } from '#models/game_analysis'
import { PIECE_VALUES, tryMove, winChance } from '#services/chess/position'

/** Qualité d'un coup, du meilleur au pire. */
export type Quality =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder'

/** Qualités pour lesquelles on montre ce qu'il fallait jouer. */
const WEAK: Quality[] = ['inaccuracy', 'mistake', 'miss', 'blunder']

/** À partir de cette perte de chances de gagner, un coup n'est plus excellent. */
const EXCELLENT = 2
/** À partir de cette perte, un coup n'est plus bon. */
const GOOD = 5
/** À partir de cette perte, une erreur devient une gaffe. */
const BLUNDER = 20
/** Au-dessus, la partie est déjà gagnée. Plus aucun coup n'est brillant. */
const ALREADY_WON = 85
/**
 * Matériel minimum donné pour parler de sacrifice. Un cavalier contre un pion, ou une tour contre
 * un fou.
 */
const SACRIFICE = 2

/** Dit si la pièce jouée peut être prise pour moins que sa valeur. */
function isSacrifice(chess: Chess, move: Move) {
  if (move.promotion) return false
  const paid = PIECE_VALUES[move.piece] - (move.captured ? PIECE_VALUES[move.captured] : 0)
  if (paid < SACRIFICE) return false

  return chess
    .moves({ verbose: true })
    .filter((reply) => reply.to === move.to)
    .some((reply) => {
      const after = new Chess(reply.after)
      const isDefended = after.moves({ verbose: true }).some((back) => back.to === move.to)
      return paid - (isDefended ? PIECE_VALUES[reply.piece] : 0) >= SACRIFICE
    })
}

/** Joue une suite de coups et donne chaque position. */
function playLine(fen: string, line: string[]) {
  const chess = new Chess(fen)
  return line.map((uci) => {
    const move = tryMove(chess, uci)!
    return { uci, san: move.san, fen: move.after }
  })
}

/**
 * Juge chaque coup des deux joueurs, d'après les chances de gagner qu'il coûte.
 * Fonction pure.
 * « mistakes » contient les coups déjà présentés au joueur comme des erreurs.
 * Une occasion est manquée quand le coup rend le cadeau de l'adversaire, sans perdre plus.
 * Une position de théorie sans nom garde celui de la précédente.
 */
export function judgeMoves(
  uciMoves: string[],
  evaluations: StoredEvaluations,
  mistakes: Set<number>
) {
  const { positions, moves } = evaluations
  const lines = new Map<number, string[]>()
  const own = new Map(moves.map((move) => [move.ply, move]))

  for (const move of moves) {
    if (move.before.pv[0]) lines.set(move.ply, move.before.pv)
    if (move.after.pv[0]) lines.set(move.ply + 1, move.after.pv)
  }

  const chess = new Chess()
  let isBook = true
  let opening: string | null = null
  let previousLoss = 0
  let previousTo: string | null = null

  return uciMoves.map((uci, ply) => {
    const color = chess.turn()
    const choices = chess.moves().length
    const move = tryMove(chess, uci)!
    const before = winChance(own.get(ply)?.before ?? positions[ply], color)
    const after = winChance(own.get(ply)?.after ?? positions[ply + 1], color)
    const loss = before - after
    const isBest = uci === lines.get(ply)?.[0] || chess.isCheckmate()
    const isPunishing = previousLoss >= MISTAKE_THRESHOLD
    const known = isBook ? bookOpening(move.after) : undefined
    isBook = known !== undefined
    opening = known ?? opening

    const judge = (): Quality => {
      if (mistakes.has(ply) || (loss >= MISTAKE_THRESHOLD && !isBest)) {
        if (isPunishing && loss <= previousLoss + GOOD) return 'miss'
        return loss >= BLUNDER ? 'blunder' : 'mistake'
      }
      if (isBook) return 'book'
      if (loss < EXCELLENT || isBest) {
        if (before < ALREADY_WON && after >= 50 && isSacrifice(chess, move)) return 'brilliant'
        if (!isBest) return 'excellent'
        return isPunishing && choices > 1 && move.to !== previousTo ? 'great' : 'best'
      }
      return loss < GOOD ? 'good' : 'inaccuracy'
    }
  
    const quality = judge()
    previousLoss = loss
    previousTo = move.to
  
    return {
      uci,
      san: move.san,
      fen: move.after,
      quality,
      opening: quality === 'book' ? opening : null,
      line: WEAK.includes(quality) ? playLine(move.before, lines.get(ply) ?? []) : [],
    }
  })
}
