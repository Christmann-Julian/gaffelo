import type Payment from '#models/payment'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class PaymentTransformer extends BaseTransformer<Payment> {
  toObject() {
    const { id, amountCents, currency, paidAt } = this.resource
    return { id, amountCents, currency, paidAt: paidAt.toISO()! }
  }
}
