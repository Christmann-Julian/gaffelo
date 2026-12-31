import User from '#models/user'
import { DateTime } from 'luxon'
import { closeSessions } from '#services/user_sessions'
import SendAccountEmail from '#jobs/send_account_email'
import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'
import { consumeToken, isTokenValid } from '#services/accounts'
import { emailValidator, resetPasswordValidator } from '#validators/user'

/**
 * Le mot de passe oublié, de la demande au nouveau mot de passe.
 */
export default class PasswordController {
  /**
   * Affiche le formulaire de demande du lien.
   *
   * @route GET /mot-de-passe-oublie
   */
  async forgot({ inertia, session }: HttpContext) {
    return inertia.render('auth/forgot_password', {
      sentTo: (session.flashMessages.get('sentTo') as string | undefined) ?? null,
    })
  }

  /**
   * Envoie le lien par e-mail, 3 fois par heure au plus. La réponse est la même, que le compte
   * existe ou non.
   *
   * @route POST /mot-de-passe-oublie
   */
  async send({ request, response, session }: HttpContext) {
    const { email } = await request.validateUsing(emailValidator)
    await limiter.use({ requests: 3, duration: '1 hour' }).attempt(`email_${email}`, async () => {
      const user = await User.findBy('email', email)
      if (user) await SendAccountEmail.dispatch({ userId: user.id, kind: 'reset_password' })
    })

    session.flash('sentTo', email)
    return response.redirect().toRoute('password.forgot')
  }

  /**
   * Affiche le formulaire du nouveau mot de passe ou signale que le lien a expiré.
   *
   * @route GET /nouveau-mot-de-passe/:token
   */
  async edit({ params, inertia }: HttpContext) {
    return inertia.render('auth/reset_password', {
      token: params.token,
      valid: await isTokenValid(params.token, 'reset_password'),
    })
  }

  /**
   * Enregistre le nouveau mot de passe, ferme les autres sessions et connecte le joueur. Le lien
   * est arrivé par e-mail. Il confirme donc aussi l'adresse.
   *
   * @route POST /nouveau-mot-de-passe/:token
   */
  async update({ params, request, auth, response, session, i18n }: HttpContext) {
    const { password } = await request.validateUsing(resetPasswordValidator)
    const user = await consumeToken(params.token, 'reset_password')
    if (!user) return response.redirect().back()

    await user.merge({ password, emailVerifiedAt: user.emailVerifiedAt ?? DateTime.now() }).save()
    await closeSessions(user)
    await auth.use('web').login(user)
    await session.tag(String(user.id))
    session.flash('success', i18n.t('messages.passwordChanged'))

    return response.redirect().toRoute('today')
  }
}
