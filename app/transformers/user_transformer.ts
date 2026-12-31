import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class UserTransformer extends BaseTransformer<User> {
  toObject() {
    return {
      name: this.resource.displayName,
      email: this.resource.email,
      isVerified: !!this.resource.emailVerifiedAt,
    }
  }
}
