import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import Subscription from '#models/subscription'
import { compose } from '@adonisjs/core/helpers'
import { beforeSave, hasMany, hasOne } from '@adonisjs/lucid/orm'
import UserChessProfile from '#models/user_chess_profile'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import type { HasMany, HasOne } from '@adonisjs/lucid/types/relations'

export type Role = 'user' | 'admin'
export type Locale = 'fr' | 'en'

export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  declare role: Role
  declare locale: Locale

  @hasOne(() => Subscription)
  declare subscription: HasOne<typeof Subscription>

  @hasMany(() => UserChessProfile)
  declare chessProfiles: HasMany<typeof UserChessProfile>

  @beforeSave()
  static normalizeEmail(user: User) {
    if (user.$dirty.email) user.email = user.email.toLowerCase()
  }

  get displayName() {
    return this.firstName || this.email.split('@')[0]
  }
}
