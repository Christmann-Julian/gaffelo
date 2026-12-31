import { AuthTokenSchema } from '#database/schema'

export default class AuthToken extends AuthTokenSchema {
  declare type: 'verify_email' | 'reset_password'
}
