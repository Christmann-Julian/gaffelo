import type { Locale } from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'

const PREFIX = /^\/(fr|en)(?=\/|$)/

/** Langue écrite au début d'une adresse, ou null. */
export function localeOf(path: string) {
  return (PREFIX.exec(path)?.[1] ?? null) as Locale | null
}

/** Enlève la langue d'une adresse. « /fr/cours » donne « /cours ». */
export function withoutLocale(path: string) {
  return path.replace(PREFIX, '') || '/'
}

/** Met une adresse dans une langue. « /cours » donne « /en/cours », et « /fr/cours » aussi. */
export function withLocale(path: string, locale: Locale) {
  const rest = withoutLocale(path)
  return `/${locale}${rest === '/' ? '' : rest}`
}

/**
 * Rend à la requête son adresse complète, avec la langue que le routeur n'avait pas besoin de
 * connaître.
 */
export function restoreUrl({ request, urlLocale }: HttpContext) {
  if (!urlLocale) return
  request.parsedUrl.pathname = withLocale(request.parsedUrl.pathname ?? '/', urlLocale)
}
