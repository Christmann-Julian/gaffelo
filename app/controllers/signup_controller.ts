import User from '#models/user'
import { DateTime } from 'luxon'
import type { Locale } from '#models/user'
import SendAccountEmail from '#jobs/send_account_email'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import { claimGuestRun } from '#services/analysis_service'
import { guestRun, RUN_COOKIE } from '#services/run_access'

/**
 * La création d'un compte.
 */
export default class SignupController {
  /**
   * Affiche le formulaire d'inscription, avec le résultat de l'analyse faite en visiteur.
   *
   * @route GET /inscription
   */
  async create(ctx: HttpContext) {
    const run = await guestRun(ctx)
    return ctx.inertia.render('auth/signup', {
      analysis: run ? { adversary: run.mainAdversary, games: run.gameIds.length } : null,
    })
  }

  /**
   * Crée le compte, y rattache l'analyse faite en visiteur et envoie l'e-mail de confirmation. La
   * réponse est la même, que le compte existe ou non : elle ne révèle pas qui est inscrit.
   *
   * @route POST /inscription
   */
  async store(ctx: HttpContext) {
    const { request, response, auth, session, i18n } = ctx
    const data = await request.validateUsing(signupValidator)
    session.put('pending_email', data.email)

    const existing = await User.findBy('email', data.email)
    if (existing) {
      await SendAccountEmail.dispatch({ userId: existing.id, kind: 'already_registered' })
      return response.redirect().toRoute('verify_email.show')
    }

    const user = await User.create({
      email: data.email,
      password: data.password,
      locale: i18n.locale as Locale,
      timezone: data.timezone,
      termsAcceptedAt: DateTime.now(),
      marketingOptInAt: data.marketing ? DateTime.now() : null,
    })
    await user.refresh()

    const run = await guestRun(ctx)
    if (run) {
      await claimGuestRun(user, run)
      response.clearCookie(RUN_COOKIE)
    }

    await auth.use('web').login(user)
    await session.tag(String(user.id))
    await SendAccountEmail.dispatch({ userId: user.id, kind: 'verify_email' })

    return response.redirect().toRoute('verify_email.show')
  }
}
