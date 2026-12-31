import Payment from '#models/payment'
import logger from '@adonisjs/core/services/logger'
import type { HttpContext } from '@adonisjs/core/http'
import { planOf } from '#services/entitlements'
import {
  checkoutUrl,
  handleEvent,
  invoicePdf,
  isBillingReady,
  portalUrl,
  readEvent,
} from '#services/billing/billing_service'

/**
 * L'abonnement Premium, payé avec Stripe.
 */
export default class BillingController {
  /**
   * Envoie le joueur vers la page de paiement de Stripe. Un joueur Premium revient à son compte.
   *
   * @route POST /premium
   */
  async checkout({ auth, inertia, response, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    if ((await planOf(user)) === 'premium') return response.redirect().toRoute('account.show')

    if (!isBillingReady()) {
      session.flash('error', i18n.t('messages.billingUnavailable'))
      return response.redirect().back()
    }

    return inertia.location(await checkoutUrl(user))
  }

  /**
   * Envoie le joueur vers le portail de Stripe, pour gérer ou résilier son abonnement.
   *
   * @route POST /premium/gerer
   */
  async portal({ auth, inertia, response }: HttpContext) {
    const user = auth.getUserOrFail()
    if (!user.stripeCustomerId || !isBillingReady()) {
      return response.redirect().toRoute('account.show')
    }

    return inertia.location(await portalUrl(user))
  }

  /**
   * Ouvre la facture PDF d'un paiement du joueur.
   *
   * @route GET /compte/factures/:id
   */
  async invoice({ auth, params, response }: HttpContext) {
    const payment = await Payment.query()
      .where('user_id', auth.getUserOrFail().id)
      .where('id', params.id)
      .firstOrFail()
    const url = isBillingReady() ? await invoicePdf(payment) : null

    return url ? response.redirect(url) : response.redirect().toRoute('account.show')
  }

  /**
   * Reçoit les événements de Stripe. Une signature invalide est refusée.
   *
   * @route POST /stripe/webhook
   */
  async webhook({ request, response }: HttpContext) {
    let event

    try {
      event = readEvent(request.raw() ?? '', request.header('stripe-signature') ?? '')
    } catch (error) {
      logger.warn({ err: error }, 'Stripe webhook refused')
      return response.badRequest()
    }

    await handleEvent(event)
    return response.noContent()
  }
}
