import { Chess } from 'chess.js'
import { attackedTargets, materialGain, tryMove } from '#services/chess/position'
import type { EvaluatedMove } from './types.js'

/** La Fourche. Le meilleur coup attaquait deux cibles à la fois et gagnait du matériel. */
export function isMissedFork(move: EvaluatedMove) {
  const best = move.before.pv[0]

  if (!best || best === move.played) return false

  const chess = new Chess(move.fen)
  const played = tryMove(chess, best)

  if (!played || attackedTargets(chess, played.to).length < 2) return false

  return materialGain(move.fen, move.before.pv) >= 2
}
