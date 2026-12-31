import User from '#models/user'
import { DateTime } from 'luxon'
import Payment from '#models/payment'
import db from '@adonisjs/lucid/services/db'
import hash from '@adonisjs/core/services/hash'
import type { HttpContext } from '@adonisjs/core/http'
import { ratingOf } from '#services/puzzles'
import { entitlementsOf } from '#services/entitlements'
import { exportData } from '#services/data_export'
import { closeSessions } from '#services/user_sessions'
import { monthlyGamesUsed } from '#services/user_games'
import SendAccountEmail from '#jobs/send_account_email'
import PaymentTransformer from '#transformers/payment_transformer'
import { cancelNow, isBillingReady } from '#services/billing/billing_service'
import {
  changePasswordValidator,
  deleteAccountValidator,
  preferencesValidator,
  profileValidator,
} from '#validators/user'

/**
 * La page du compte
 */
export default class AccountController {
  /**
   * Affiche le compte : profil, comptes d'échecs, offre, quota du mois, préférences et paiements.
   *
   * @route GET /compte
   */
  async show({ auth, inertia, request }: HttpContext) {
    const user = auth.getUserOrFail()
    const entitlements = await entitlementsOf(user)
    const subscription = await user.related('subscription').query().first()
    const profiles = await user.related('chessProfiles').query().preload('chessProfile')
    const payments = await Payment.query().where('user_id', user.id).orderBy('paid_at', 'desc')

    return inertia.render('account', {
      profile: { firstName: user.firstName, email: user.email },
      rating: profiles.length ? await ratingOf(user) : null,
      chessProfiles: profiles.map(({ chessProfile }) => ({
        platform: chessProfile.platform,
        username: chessProfile.username,
        lastSyncedAt: chessProfile.lastSyncedAt?.toISO() ?? null,
      })),
      plan: entitlements.plan,
      subscription: subscription && {
        endsAt: subscription.currentPeriodEnd?.toISO() ?? null,
        isEnding: subscription.cancelAtPeriodEnd,
        isManaged: !!subscription.stripeSubscriptionId && isBillingReady(),
      },
      quota:
        entitlements.monthlyGames === null
          ? null
          : { used: await monthlyGamesUsed(user), limit: entitlements.monthlyGames },
      preferences: { weeklyDigest: user.weeklyDigest, marketing: !!user.marketingOptInAt },
      payments: PaymentTransformer.transform(payments),
      paymentReceived: request.qs().paiement === 'ok',
    })
  }

  /**
   * Modifie le prénom et l'e-mail. Un nouvel e-mail doit être confirmé à nouveau.
   *
   * @route PUT /compte
   */
  async update({ auth, request, response, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const { firstName, email } = await request.validateUsing(profileValidator)
    const changesEmail = email !== user.email
    user.firstName = firstName

    if (changesEmail) {
      if (await User.findBy('email', email)) {
        session.flash('inputErrorsBag', { email: [i18n.t('messages.emailUnavailable')] })
        return response.redirect().back()
      }
      user.merge({ email, emailVerifiedAt: null })
    }

    await user.save()

    if (changesEmail) {
      await SendAccountEmail.dispatch({ userId: user.id, kind: 'verify_email' })
      return response.redirect().toRoute('verify_email.show')
    }

    session.flash('success', i18n.t('messages.saved'))

    return response.redirect().back()
  }

  /**
   * Change le mot de passe, après vérification de l'actuel et ferme les autres sessions.
   *
   * @route PUT /compte/mot-de-passe
   */
  async password({ auth, request, response, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const data = await request.validateUsing(changePasswordValidator)

    if (!(await hash.verify(user.password, data.currentPassword))) {
      session.flash('inputErrorsBag', { currentPassword: [i18n.t('messages.wrongPassword')] })
      return response.redirect().back()
    }

    await user.merge({ password: data.password }).save()
    await closeSessions(user, session.sessionId)

    session.flash('success', i18n.t('messages.passwordChanged'))

    return response.redirect().back()
  }

  /**
   * Active ou désactive le bilan de la semaine et les nouveautés. La date d'un accord déjà donné
   * est conservée.
   *
   * @route PUT /compte/preferences
   */
  async preferences({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { weeklyDigest, marketing } = await request.validateUsing(preferencesValidator)

    await user
      .merge({
        weeklyDigest,
        marketingOptInAt: marketing ? (user.marketingOptInAt ?? DateTime.now()) : null,
      })
      .save()

    return response.redirect().back()
  }

  /**
   * Délie le compte Lichess ou Chess.com.
   *
   * @route DELETE /compte/echecs/:platform
   */
  async unlink({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()
    await user.related('chessProfiles').query().where('platform', params.platform).delete()

    return response.redirect().back()
  }

  /**
   * Télécharge toutes les données du joueur dans un fichier JSON.
   *
   * @route GET /compte/donnees
   */
  async export({ auth, response }: HttpContext) {
    response.header('content-disposition', 'attachment; filename="gaffelo.json"')
    response.header('content-type', 'application/json; charset=utf-8')

    return JSON.stringify(await exportData(auth.getUserOrFail()), null, 2)
  }

  /**
   * Supprime le compte après vérification du mot de passe et résilie l'abonnement. Tout est effacé,
   * sauf les paiements que la comptabilité doit garder.
   *
   * @route DELETE /compte
   */
  async destroy({ auth, request, response, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const { password } = await request.validateUsing(deleteAccountValidator)

    if (!(await hash.verify(user.password, password))) {
      session.flash('inputErrorsBag', { password: [i18n.t('messages.wrongPassword')] })
      return response.redirect().back()
    }

    const subscription = await user.related('subscription').query().first()
    if (subscription?.isOpen) await cancelNow(subscription)

    await auth.use('web').logout()
    await closeSessions(user)
    await db.from('users').where('id', user.id).delete()

    return response.redirect().toRoute('home')
  }
}
