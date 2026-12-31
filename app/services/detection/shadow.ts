import type { Color } from 'chess.js'
import { materialGain, opposite, parseUci, passTurn, winChance } from '#services/chess/position'
import { MISTAKE_THRESHOLD, type EvaluatedMove } from './types.js'

/**
 * Coup que l'adversaire menaçait déjà avant celui du joueur, s'il y en a un.
 * Il y a menace si l'adversaire gagnait quelque chose quand le joueur passait son tour.
 */
export function existingThreat(move: EvaluatedMove, color: Color): string | null {
  if (!move.passed?.pv[0]) return null
  const loss = winChance(move.before, color) - winChance(move.passed, color)
  if (loss < MISTAKE_THRESHOLD) return null

  const passedFen = passTurn(move.fen)
  if (!passedFen) return null

  const mates = move.passed.mate !== null && winChance(move.passed, opposite(color)) === 100

  return mates || materialGain(passedFen, move.passed.pv) >= 1 ? move.passed.pv[0] : null
}

/** L'Ombre. La menace était déjà là et le coup joué ne l'arrête pas. */
export function isMissedThreat(move: EvaluatedMove, color: Color) {
  const threat = existingThreat(move, color)
  const reply = move.after.pv[0]

  return !!threat && !!reply && parseUci(threat).to === parseUci(reply).to
}

/** La menace était réelle et le joueur l'a arrêtée. */
export function isParriedThreat(move: EvaluatedMove, color: Color) {
  const drop = winChance(move.before, color) - winChance(move.after, color)
  return drop < MISTAKE_THRESHOLD / 2 && existingThreat(move, color) !== null
}
