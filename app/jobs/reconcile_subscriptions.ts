import { Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import { reconcileSubscriptions } from '#services/billing/billing_service'

/**
 * Compare les abonnements avec Stripe, au cas où une notification se serait perdue.
 *
 * @queue background
 * @schedule Tous les jours à 3 h 30 (Paris)
 */
export default class ReconcileSubscriptions extends Job<Record<string, never>> {
  static options: JobOptions = { queue: 'background', maxRetries: 2 }

  /**
   * Met à jour les abonnements qui ne correspondent plus.
   */
  async execute() {
    await reconcileSubscriptions()
  }
}
