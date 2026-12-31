import type { Locale } from '#models/user'
import { appUrl } from '#config/app'
import { legalText } from '#services/legal'
import { withLocale } from '#services/locale_url'
import { planOf } from '#services/entitlements'
import { localeValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { LOCALE_COOKIE } from '#middleware/detect_user_locale_middleware'

/**
 * Les pages publiques et le choix de la langue.
 */
export default class PagesController {
  /**
   * Affiche l'accueil aux visiteurs. Un joueur arrive sur la page « Aujourd'hui ».
   *
   * @route GET /
   */
  async home({ inertia, auth, response }: HttpContext) {
    if (auth.user) return response.redirect().toRoute('today')
    return inertia.render('home', {})
  }

  /**
   * Affiche les offres et leurs prix, avec l'offre actuelle du joueur.
   *
   * @route GET /tarifs
   */
  async pricing({ inertia, auth }: HttpContext) {
    return inertia.render('pricing', { plan: auth.user ? await planOf(auth.user) : null })
  }

  /**
   * Affiche un texte légal, choisi d'après le nom de la route (mentions légales, confidentialité
   * ou conditions).
   *
   * @route GET /mentions-legales
   * @route GET /confidentialite
   * @route GET /conditions
   */
  async legal({ inertia, route, i18n }: HttpContext) {
    const topic = route!.name!.replace('legal.', '') as 'notice' | 'privacy' | 'terms'
    return inertia.render('legal', { topic, ...(await legalText(topic, i18n.locale as Locale)) })
  }

  /**
   * Change la langue et la retient. La page entière est rechargée à la même adresse dans l'autre
   * langue.
   *
   * @route POST /langue
   */
  async locale({ request, response, auth, inertia }: HttpContext) {
    const { locale } = await request.validateUsing(localeValidator)
    if (auth.user) await auth.user.merge({ locale }).save()

    response.plainCookie(LOCALE_COOKIE, locale, { encode: false, maxAge: '1y', httpOnly: false })
    const referrer = request.header('referer')
    const { pathname, search } = new URL(referrer && URL.canParse(referrer) ? referrer : appUrl)

    return inertia.location(withLocale(pathname, locale) + search)
  }
}
