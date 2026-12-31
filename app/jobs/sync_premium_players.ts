import User from '#models/user'
import { Job } from '@adonisjs/queue'
import { planOf } from '#services/entitlements'
import type { JobOptions } from '@adonisjs/queue/types'
import { startUserRun } from '#services/analysis_service'

/**
 * Cherche les nouvelles parties des comptes Premium.
 *
 * @queue background
 * @schedule Toutes les 6 heures
 */
export default class SyncPremiumPlayers extends Job<Record<string, never>> {
  static options: JobOptions = { queue: 'background', maxRetries: 1 }

  /**
   * Lance un import pour chaque compte d'échecs relié à un joueur Premium.
   */
  async execute() {
    const users = await User.query().whereHas('subscription', (query) => query)
    for (const user of users) {
      if ((await planOf(user)) !== 'premium') continue
      const links = await user.related('chessProfiles').query().preload('chessProfile')
      for (const link of links) await startUserRun(user, link.chessProfile, true)
    }
  }
}
