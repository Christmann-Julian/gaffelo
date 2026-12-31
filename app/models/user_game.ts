import { UserGameSchema } from '#database/schema'

export default class UserGame extends UserGameSchema {
  declare source: 'signup' | 'monthly' | 'premium' | 'pgn'
}
