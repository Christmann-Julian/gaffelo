import Stripe from 'stripe'
import env from '#start/env'
import { DateTime } from 'luxon'
import User from '#models/user'
import Payment from '#models/payment'
import { withLocale } from '#services/locale_url'
import { appUrl } from '#config/app'
import Subscription from '#models/subscription'
import db from '@adonisjs/lucid/services/db'
import { startUserRun } from '#services/analysis_service'

const secretKey = env.get('STRIPE_SECRET_KEY')
const stripe = secretKey ? new Stripe(secretKey) : null

/** Sert seulement à vérifier les signatures, même sans clé Stripe. */
const webhooks = Stripe.webhooks

/** Dit si le paiement est configuré. */
export function isBillingReady() {
  return !!stripe && !!env.get('STRIPE_PRICE_ID')
}

/**
 * Client Stripe.
 * Échoue si aucune clé n'est configurée.
 */
function client() {
  if (!stripe) throw new Error('Stripe is not configured')
  return stripe
}

/** Adresse complète d'une page, dans la langue du joueur. */
const absolute = (user: User, path: string) => new URL(withLocale(path, user.locale), appUrl).href

/**
 * Adresse de la page de paiement.
 * Crée le client Stripe au premier achat.
 */
export async function checkoutUrl(user: User) {
  if (!user.stripeCustomerId) {
    const customer = await client().customers.create({
      email: user.email,
      metadata: { userId: String(user.id) },
    })
    await user.merge({ stripeCustomerId: customer.id }).save()
  }

  const session = await client().checkout.sessions.create({
    mode: 'subscription',
    customer: user.stripeCustomerId!,
    client_reference_id: String(user.id),
    line_items: [{ price: env.get('STRIPE_PRICE_ID')!, quantity: 1 }],
    locale: user.locale,
    success_url: absolute(user, '/compte?paiement=ok'),
    cancel_url: absolute(user, '/tarifs'),
  })

  return session.url!
}

/** Adresse du portail Stripe, où le joueur gère son abonnement. */
export async function portalUrl(user: User) {
  const session = await client().billingPortal.sessions.create({
    customer: user.stripeCustomerId!,
    return_url: absolute(user, '/compte'),
  })
  return session.url
}

/**
 * Adresse du PDF d'une facture.
 * Les liens de Stripe expirent donc on les demande au moment voulu.
 */
export async function invoicePdf(payment: Payment) {
  const invoice = await client().invoices.retrieve(payment.stripeInvoiceId)
  return invoice.invoice_pdf ?? null
}

/** Résilie un abonnement tout de suite. */
export async function cancelNow(subscription: Subscription) {
  if (subscription.stripeSubscriptionId && stripe) {
    await stripe.subscriptions.cancel(subscription.stripeSubscriptionId)
  }
}

/** Lit un événement de Stripe et vérifie sa signature. */
export function readEvent(body: string, signature: string) {
  return webhooks.constructEvent(body, signature, env.get('STRIPE_WEBHOOK_SECRET') ?? '')
}

const idOf = (value: string | { id: string } | null) =>
  typeof value === 'string' ? value : (value?.id ?? null)

/**
 * Enregistre l'état d'un abonnement.
 * La fin d'un ancien abonnement ne ferme pas un plus récent.
 * À l'ouverture de Premium, lance la relecture de 100 parties.
 */
async function saveSubscription(source: Stripe.Subscription) {
  const user = await User.findBy('stripeCustomerId', idOf(source.customer))

  if (!user) return

  const before = await Subscription.findBy('userId', user.id)
  const wasOpen = before?.isOpen ?? false

  if (
    before?.stripeSubscriptionId &&
    before.stripeSubscriptionId !== source.id &&
    source.status === 'canceled'
  ) {
    return
  }

  const end = source.items.data[0]?.current_period_end
  const subscription = await Subscription.updateOrCreate(
    { userId: user.id },
    {
      stripeSubscriptionId: source.id,
      status: source.status,
      currentPeriodEnd: end ? DateTime.fromSeconds(end) : null,
      cancelAtPeriodEnd: source.cancel_at_period_end || !!source.cancel_at,
    }
  )

  if (!wasOpen && subscription.isOpen) {
    const links = await user.related('chessProfiles').query().preload('chessProfile')
    for (const link of links) await startUserRun(user, link.chessProfile)
  }
}

/** Enregistre une facture payée. */
async function savePayment(invoice: Stripe.Invoice) {
  const user = await User.findBy('stripeCustomerId', idOf(invoice.customer))

  if (!invoice.id || !invoice.amount_paid) return

  await Payment.updateOrCreate(
    { stripeInvoiceId: invoice.id },
    {
      userId: user?.id ?? null,
      amountCents: invoice.amount_paid,
      currency: invoice.currency,
      status: 'paid',
      paidAt: DateTime.fromSeconds(invoice.status_transitions?.paid_at ?? invoice.created),
    }
  )
}

/**
 * Traite un événement de Stripe, une seule fois.
 * Seul cet appel ouvre Premium, jamais la page de retour.
 * Si le traitement échoue, l'événement est oublié pour que Stripe puisse le renvoyer.
 */
export async function handleEvent(event: Stripe.Event) {
  const inserted = await db.rawQuery(
    `INSERT INTO stripe_events (event_id, type, processed_at) VALUES (?, ?, now())
     ON CONFLICT DO NOTHING RETURNING event_id`,
    [event.id, event.type]
  )
  if (!inserted.rows.length) return

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await saveSubscription(event.data.object)
        break
      case 'invoice.paid':
        await savePayment(event.data.object)
        break
    }
  } catch (error) {
    await db.from('stripe_events').where('event_id', event.id).delete()
    throw error
  }
}

/**
 * Compare chaque nuit les abonnements avec Stripe, au cas où une notification se serait perdue.
 */
export async function reconcileSubscriptions() {
  if (!stripe) return

  const subscriptions = await Subscription.query()
    .whereNotNull('stripe_subscription_id')
    .whereNot('status', 'canceled')

  for (const { stripeSubscriptionId } of subscriptions) {
    await saveSubscription(await stripe.subscriptions.retrieve(stripeSubscriptionId!))
  }
}
