import { sideToMove } from '~/lib/chess'
import type { Translate } from '~/lib/i18n'

export function puzzleGoal(puzzle: { fen: string; mateIn: number | null }, t: Translate) {
  const isWhite = sideToMove(puzzle.fen) === 'white'

  if (puzzle.mateIn) {
    return t(isWhite ? 'puzzles.whiteMates' : 'puzzles.blackMates', { count: puzzle.mateIn })
  }

  return t(isWhite ? 'puzzles.whiteWins' : 'puzzles.blackWins')
}
