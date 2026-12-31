import { Chess } from 'chess.js'
import { materialGain, parseUci, tryMove } from '#services/chess/position'
import type { EvaluatedMove } from './types.js'

/** La Distraite. La meilleure réponse prend une pièce laissée en prise. */
export function isHangingPiece(move: EvaluatedMove) {
  const chess = new Chess(move.fen)
  if (!tryMove(chess, move.played)) return false

  const reply = move.after.pv[0]
  if (!reply) return false

  const target = chess.get(parseUci(reply).to)
  if (!target || target.type === 'p') return false

  return materialGain(chess.fen(), move.after.pv) >= 2
}
