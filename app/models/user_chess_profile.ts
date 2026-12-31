import { UserChessProfileSchema } from '#database/schema'
import ChessProfile from '#models/chess_profile'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { Platform } from '#services/platforms/types'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class UserChessProfile extends UserChessProfileSchema {
  declare platform: Platform

  @belongsTo(() => ChessProfile)
  declare chessProfile: BelongsTo<typeof ChessProfile>
}
