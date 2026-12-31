import type { NextFn } from '@adonisjs/core/types/http'
import type { HttpContext } from '@adonisjs/core/http'
import { localeOf, restoreUrl, withLocale } from '#services/locale_url'

/** Once the route is found: real address again, and redirections in the same language */
export default class RestoreLocaleMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    restoreUrl(ctx)
    await next()

    const location = ctx.response.getHeader('location')
    if (!ctx.urlLocale || typeof location !== 'string') return
    if (/^\/(?!\/)/.test(location) && !localeOf(location)) {
      const [path, query] = location.split('?')
      const target = withLocale(path, ctx.urlLocale)
      ctx.response.header('location', query ? `${target}?${query}` : target)
    }
  }
}
