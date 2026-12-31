import User from '#models/user'
import { loginValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'

/**
 * La connexion et la déconnexion.
 */
export default class SessionController {
  /**
   * Affiche le formulaire de connexion.
   *
   * @route GET /connexion
   */
  async create({ inertia }: HttpContext) {
    return inertia.render('auth/login', {})
  }

  /**
   * Connecte le joueur. Bloqué pendant 15 minutes après 5 échecs.
   *
   * @route POST /connexion
   */
  async store({ request, auth, response, session, i18n }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    const failures = limiter.use({ requests: 5, duration: '15 mins', blockDuration: '15 mins' })
    const [blocked, user] = await failures.penalize(`login_${request.ip()}_${email}`, () =>
      User.verifyCredentials(email, password)
    )

    if (blocked) {
      session.flash('inputErrorsBag', { email: [i18n.t('messages.tooManyLogins')] })
      return response.redirect().back()
    }

    await auth.use('web').login(user)
    await session.tag(String(user.id))

    return response.redirect().toIntended('/aujourdhui')
  }

  /**
   * Déconnecte le joueur.
   *
   * @route POST /deconnexion
   */
  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('home')
  }
}
