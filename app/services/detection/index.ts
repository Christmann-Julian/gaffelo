import { winChance } from '#services/chess/position'
import { isMissedFork } from './fork.js'
import { lostEndgame } from './nibbler.js'
import { isHangingPiece } from './scatterbrain.js'
import { isMissedThreat, isParriedThreat } from './shadow.js'
import {
  MISTAKE_THRESHOLD,
  type Adversary,
  type EvaluatedGame,
  type EvaluatedMove,
  type Moment,
} from './types.js'

/**
 * À augmenter à chaque changement de règle. Les anciennes parties sont alors jugées à nouveau.
 */
export const DETECTOR_VERSION = 1

/** Nombre de coups complets pendant lesquels une erreur est mise sur le compte de l'ouverture. */
const OPENING_MOVES = 12

/**
 * Adversaire responsable d'une erreur, ou null.
 * Le premier qui correspond l'emporte.
 */
function recognize(move: EvaluatedMove, game: EvaluatedGame): Adversary | null {
  if (isHangingPiece(move)) return 'scatterbrain'
  if (isMissedThreat(move, game.color)) return 'shadow'
  if (isMissedFork(move)) return 'fork'
  if (move.ply < OPENING_MOVES * 2) return 'fog'
  return null
}

/**
 * Repère les moments marquants d'une partie évaluée comme les erreurs et menaces parées.
 * Fonction pure.
 */
export function detectMoments(game: EvaluatedGame): Moment[] {
  const nibbled = lostEndgame(game)
  const moments: Moment[] = []

  for (const move of game.moves) {
    const winBefore = winChance(move.before, game.color)
    const winAfter = winChance(move.after, game.color)
    const base = {
      ply: move.ply,
      fen: move.fen,
      lastMove: move.lastMove,
      playedMove: move.played,
      bestMove: move.before.pv[0] ?? move.played,
      goodMoves: move.goodMoves,
      winBefore,
      winAfter,
    }

    if (winBefore - winAfter >= MISTAKE_THRESHOLD || move === nibbled) {
      const adversary = move === nibbled ? 'nibbler' : recognize(move, game)
      moments.push({ ...base, kind: 'missed', adversary, refutation: move.after.pv[0] ?? null })
    } else if (isParriedThreat(move, game.color)) {
      moments.push({
        ...base,
        kind: 'parried',
        adversary: 'shadow',
        refutation: move.passed!.pv[0],
      })
    }
  }
  return moments
}
