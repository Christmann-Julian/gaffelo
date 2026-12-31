import Stripe from 'stripe'
import { DateTime } from 'luxon'
import env from '#start/env'
import { test } from '@japa/runner'
import type User from '#models/user'
import Payment from '#models/payment'
import { createUser } from '#tests/helpers'
import { planOf } from '#services/entitlements'
import type { ApiClient } from '@japa/api-client'
import testUtils from '@adonisjs/core/services/test_utils'

/** Fin de la période payée, dans un mois, en secondes comme chez Stripe. */
const periodEnd = Math.floor(DateTime.now().plus({ month: 1 }).toSeconds())

/** Notification de Stripe sur l'abonnement d'un joueur. */
function subscriptionEvent(id: string, type: string, user: User, status: string) {
  return {
    id,
    object: 'event',
    type: `customer.subscription.${type}`,
    data: {
      object: {
        id: 'sub_test',
        customer: user.stripeCustomerId,
        status,
        cancel_at_period_end: false,
        items: { data: [{ current_period_end: periodEnd }] },
      },
    },
  }
}

/**
 * Envoie une notification signée comme le fait Stripe.
 * Un autre secret donne une fausse signature.
 */
function send(client: ApiClient, event: object, secret = env.get('STRIPE_WEBHOOK_SECRET')!) {
  const payload = JSON.stringify(event)
  const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret })
  return client
    .post('/stripe/webhook')
    .header('stripe-signature', signature)
    .type('application/json')
    .json(JSON.parse(payload))
}

/** Les notifications de Stripe, simulées : aucun appel à Stripe. */
test.group('Stripe webhook', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  /** Crée un joueur déjà client chez Stripe. */
  async function customer() {
    const user = await createUser()
    return user.merge({ stripeCustomerId: `cus_${user.id}` }).save()
  }

  /** Un abonnement actif ouvre Premium, sa suppression ramène à l'offre gratuite. */
  test('opens Premium, then closes it', async ({ client, assert }) => {
    const user = await customer()
    const opened = await send(client, subscriptionEvent('evt_1', 'created', user, 'active'))
    opened.assertStatus(204)
    assert.equal(await planOf(user), 'premium')

    await send(client, subscriptionEvent('evt_2', 'deleted', user, 'canceled'))
    assert.equal(await planOf(user), 'free')
  })

  /** Une notification reçue deux fois n'est traitée qu'une fois : elle ne rouvre pas Premium. */
  test('handles each event once', async ({ client, assert }) => {
    const user = await customer()
    await send(client, subscriptionEvent('evt_1', 'created', user, 'active'))
    await send(client, subscriptionEvent('evt_2', 'deleted', user, 'canceled'))
    await send(client, subscriptionEvent('evt_1', 'created', user, 'active'))
    assert.equal(await planOf(user), 'free')
  })

  /** Une notification mal signée est refusée et ne change rien. */
  test('refuses a wrong signature', async ({ client, assert }) => {
    const user = await customer()
    const event = subscriptionEvent('evt_1', 'created', user, 'active')
    const response = await send(client, event, 'whsec_someone_else')
    response.assertStatus(400)
    assert.equal(await planOf(user), 'free')
  })

  /** Une facture payée est enregistrée avec son montant et son joueur. */
  test('keeps a trace of the payments', async ({ client, assert }) => {
    const user = await customer()
    await send(client, {
      id: 'evt_1',
      object: 'event',
      type: 'invoice.paid',
      data: {
        object: {
          id: 'in_test',
          customer: user.stripeCustomerId,
          amount_paid: 500,
          currency: 'eur',
          created: periodEnd,
        },
      },
    })
    const payment = await Payment.findByOrFail('stripeInvoiceId', 'in_test')
    assert.equal(payment.amountCents, 500)
    assert.equal(payment.userId, user.id)
  })
})
