import type { Locale } from '#models/user'
import { I18n } from '@adonisjs/i18n'
import type { HttpContext } from '@adonisjs/core/http'
import { RequestValidator } from '@adonisjs/core/http'
import { appUrl } from '#config/app'
import { withLocale } from '#services/locale_url'
import type { NextFn } from '@adonisjs/core/types/http'
import i18nManager from '@adonisjs/i18n/services/main'

export const LOCALE_COOKIE = 'locale'

/**
 * The address decides. Without a language in it, a player keeps the language in the account, a visitor in a cookie
 */
export default class DetectUserLocaleMiddleware {
  static {
    RequestValidator.messagesProvider = (ctx) => ctx.i18n.createMessagesProvider()
  }

  private detect(ctx: HttpContext): Locale {
    if (ctx.urlLocale) return ctx.urlLocale
    if (ctx.auth.user) return ctx.auth.user.locale
    const cookie = ctx.request.plainCookie(LOCALE_COOKIE, { encoded: false })
    if (cookie === 'fr' || cookie === 'en') return cookie
    return ctx.request.language(['fr', 'en']) === 'en' ? 'en' : 'fr'
  }

  async handle(ctx: HttpContext, next: NextFn) {
    const { request, response, session } = ctx
    ctx.i18n = i18nManager.locale(this.detect(ctx))
    ctx.containerResolver.bindValue(I18n, ctx.i18n)

    if (!ctx.urlLocale && ['GET', 'HEAD'].includes(request.method())) {
      session.reflash()
      return response.redirect().toPath(withLocale(request.url(), ctx.i18n.locale as Locale))
    }

    const address = (locale: Locale) => new URL(withLocale(request.url(), locale), appUrl).href
    ctx.view.share({
      i18n: ctx.i18n,
      addresses: { fr: address('fr'), en: address('en') },
    })

    return next()
  }
}

declare module '@adonisjs/core/http' {
  export interface HttpContext {
    i18n: I18n
  }
}
