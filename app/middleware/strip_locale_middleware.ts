import type { Locale } from '#models/user'
import type { NextFn } from '@adonisjs/core/types/http'
import type { HttpContext } from '@adonisjs/core/http'
import i18nManager from '@adonisjs/i18n/services/main'
import { localeOf, withoutLocale } from '#services/locale_url'

/**
 * Every page exists under /fr and /en. The prefix is removed before the routes
 * are searched, so that they are declared once. It comes back right after.
 */
export default class StripLocaleMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const { parsedUrl } = ctx.request
    const locale = localeOf(parsedUrl.pathname ?? '/')

    if (locale) {
      ctx.urlLocale = locale
      ctx.i18n = i18nManager.locale(locale)
      ctx.view.share({ i18n: ctx.i18n })
      parsedUrl.pathname = withoutLocale(parsedUrl.pathname!)
    }

    return next()
  }
}

declare module '@adonisjs/core/http' {
  export interface HttpContext {
    urlLocale?: Locale
  }
}
