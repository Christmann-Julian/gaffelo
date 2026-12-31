import { GameAnalysisSchema } from '#database/schema'
import { column } from '@adonisjs/lucid/orm'
import type { Evaluation } from '#services/chess/position'
import type { EvaluatedGame } from '#services/detection/types'

export interface StoredEvaluations {
  positions: Pick<Evaluation, 'cp' | 'mate'>[]
  /** Kept to judge the game again when the detection rules change */
  moves: EvaluatedGame['moves']
}

export default class GameAnalysis extends GameAnalysisSchema {
  @column({ prepare: (value) => (value === null ? null : JSON.stringify(value)) })
  declare evaluations: StoredEvaluations
}
