import { Chess } from 'chess.js'
import { isEndgame, winChance } from '#services/chess/position'
import type { EvaluatedGame, EvaluatedMove } from './types.js'

/**
 * Le Grignoteur, jugé sur toute la partie.
 * Une finale atteinte avec au moins 75 % de chances de gagner n'a pas été gagnée.
 * Renvoie le coup qui a coûté le plus cher.
 */
export function lostEndgame(game: EvaluatedGame): EvaluatedMove | null {
  if (game.result === 'win') return null

  const endgame = game.moves.filter((move) => isEndgame(new Chess(move.fen)))
  const start = endgame.findIndex((move) => winChance(move.before, game.color) >= 75)

  if (start === -1) return null

  let worst: EvaluatedMove | null = null
  let worstDrop = 0
  for (const move of endgame.slice(start)) {
    const drop = winChance(move.before, game.color) - winChance(move.after, game.color)
    if (drop > worstDrop) {
      worst = move
      worstDrop = drop
    }
  }

  return worst
}
