import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Holds back the accounts whose email is not confirmed yet
 */
export default class VerifiedMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    if (!ctx.auth.user?.emailVerifiedAt) {
      return ctx.response.redirect().toRoute('verify_email.show')
    }
    return next()
  }
}
