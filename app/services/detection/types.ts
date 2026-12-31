import type { Color } from 'chess.js'
import type { Evaluation } from '#services/chess/position'

export const ADVERSARIES = ['scatterbrain', 'shadow', 'fork', 'fog', 'nibbler'] as const
export type Adversary = (typeof ADVERSARIES)[number]

/** Un coup du joueur, avec tout ce dont les détecteurs ont besoin. */
export interface EvaluatedMove {
  ply: number
  fen: string
  lastMove: string | null
  played: string
  before: Evaluation
  after: Evaluation
  passed: Evaluation | null
  goodMoves: string[]
}

/** Une partie évaluée, avec les coups du joueur. */
export interface EvaluatedGame {
  color: Color
  result: 'win' | 'loss' | 'draw'
  moves: EvaluatedMove[]
}

/** Un moment marquant. Une erreur ou une menace parée. */
export interface Moment {
  ply: number
  kind: 'missed' | 'parried'
  adversary: Adversary | null
  fen: string
  lastMove: string | null
  playedMove: string
  bestMove: string
  refutation: string | null
  goodMoves: string[]
  winBefore: number
  winAfter: number
}

/** Un coup qui coûte au moins ce nombre de points de chances de gagner est une erreur. */
export const MISTAKE_THRESHOLD = 10
