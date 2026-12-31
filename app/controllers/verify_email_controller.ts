import User from '#models/user'
import { DateTime } from 'luxon'
import AnalysisRun from '#models/analysis_run'
import { consumeToken } from '#services/accounts'
import { emailValidator } from '#validators/user'
import UserAdversary from '#models/user_adversary'
import SendAccountEmail from '#jobs/send_account_email'
import type { HttpContext } from '@adonisjs/core/http'
import limiter from '@adonisjs/limiter/services/main'

/**
 * La confirmation de l'adresse e-mail.
 */
export default class VerifyEmailController {
  /**
   * Demande au joueur d'ouvrir le lien reçu par e-mail.
   *
   * @route GET /verifier-email
   */
  async show({ inertia, auth, session, response }: HttpContext) {
    if (auth.user?.emailVerifiedAt) return response.redirect().toRoute('today')
    const email = auth.user?.email ?? (session.get('pending_email') as string | undefined)
    if (!email) return response.redirect().toRoute('signup.create')
    return inertia.render('auth/verify_email', { email, canFix: !!auth.user })
  }

  /**
   * Renvoie le lien, 3 fois par heure au plus.
   *
   * @route POST /verifier-email
   */
  async resend({ auth, session, response, i18n }: HttpContext) {
    const user = auth.user

    if (user && !user.emailVerifiedAt) {
      const sent = await limiter
        .use({ requests: 3, duration: '1 hour' })
        .attempt(`email_${user.email}`, () =>
          SendAccountEmail.dispatch({ userId: user.id, kind: 'verify_email' }).run()
        )

      if (!sent) {
        session.flash('error', i18n.t('messages.tooManyEmails'))
        return response.redirect().back()
      }
    }

    session.flash('success', i18n.t('messages.linkSent'))
    return response.redirect().back()
  }

  /**
   * Corrige une adresse mal tapée avant sa confirmation et envoie un nouveau lien.
   *
   * @route PUT /verifier-email
   */
  async update({ auth, request, session, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const { email } = await request.validateUsing(emailValidator)

    if (user.emailVerifiedAt) return response.redirect().toRoute('today')
    session.put('pending_email', email)

    const taken = await User.query().where('email', email).whereNot('id', user.id).first()
    if (!taken) {
      await user.merge({ email }).save()
      await SendAccountEmail.dispatch({ userId: user.id, kind: 'verify_email' })
    }

    session.flash('success', i18n.t('messages.linkSent'))
    return response.redirect().toRoute('verify_email.show')
  }

  /**
   * Confirme l'adresse à partir du lien de l'e-mail et connecte le joueur. Le lien marche sur tous
   * les appareils.
   *
   * @route GET /verifier-email/:token
   */
  async confirm({ params, auth, response, session, i18n }: HttpContext) {
    const user = await consumeToken(params.token, 'verify_email')

    if (!user) {
      if (auth.user?.emailVerifiedAt) return response.redirect().toRoute('verify_email.done')
      session.flash('error', i18n.t('messages.linkExpired'))
      return response.redirect().toRoute(auth.user ? 'verify_email.show' : 'session.create')
    }

    await user.merge({ emailVerifiedAt: DateTime.now() }).save()
    await auth.use('web').login(user)
    await session.tag(String(user.id))

    return response.redirect().toRoute('verify_email.done')
  }

  /**
   * Annonce que l'adresse est confirmée avec l'adversaire déjà trouvé.
   *
   * @route GET /email-verifie
   */
  async done({ auth, inertia }: HttpContext) {
    const user = auth.getUserOrFail()
    const current = await UserAdversary.query()
      .where('user_id', user.id)
      .where('status', 'current')
      .first()
    const run = await AnalysisRun.query().where('user_id', user.id).first()

    return inertia.render('auth/email_verified', {
      email: user.email,
      adversary: current?.adversary ?? null,
      games: run?.gameIds.length ?? 0,
    })
  }
}
