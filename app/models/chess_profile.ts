import { ChessProfileSchema } from '#database/schema'
import type { Platform } from '#services/platforms/types'

export default class ChessProfile extends ChessProfileSchema {
  declare platform: Platform
}
