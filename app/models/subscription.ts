import { SubscriptionSchema } from '#database/schema'
import { DateTime } from 'luxon'

export default class Subscription extends SubscriptionSchema {
  /** Cancelled subscriptions stay open until the end of the paid period */
  get isOpen() {
    if (!['active', 'trialing', 'past_due'].includes(this.status)) return false
    return !this.currentPeriodEnd || this.currentPeriodEnd > DateTime.now().minus({ days: 1 })
  }
}
