import { AnalysisRunSchema } from '#database/schema'
import ChessProfile from '#models/chess_profile'
import { belongsTo, column } from '@adonisjs/lucid/orm'
import type { Adversary } from '#services/detection/types'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class AnalysisRun extends AnalysisRunSchema {
  declare status: 'importing' | 'analyzing' | 'done' | 'failed'
  declare mainAdversary: Adversary | null

  @column({ prepare: (value) => (value === null ? null : JSON.stringify(value)) })
  declare gameIds: string[]

  @belongsTo(() => ChessProfile)
  declare chessProfile: BelongsTo<typeof ChessProfile>
}
