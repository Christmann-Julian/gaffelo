import User from '#models/user'
import { DateTime } from 'luxon'
import { Job } from '@adonisjs/queue'
import { sendMessage } from '#services/messages'
import type { JobOptions } from '@adonisjs/queue/types'
import i18nManager from '@adonisjs/i18n/services/main'
import { sessionsThisWeek, trainingAdversary } from '#services/training/training_service'

/**
 * Envoie le bilan de la semaine aux joueurs qui l'ont accepté.
 *
 * @queue mail
 * @schedule Le dimanche à 18 h (Paris)
 */
export default class SendWeeklyDigests extends Job<{ userId?: number }> {
  static options: JobOptions = { queue: 'mail', maxRetries: 2 }

  /**
   * Crée une tâche par joueur. Un e-mail en échec ne renvoie pas les autres. Avec un joueur, lui
   * envoie son bilan.
   */
  async execute() {
    if (this.payload.userId) return this.send(await User.find(this.payload.userId))

    const users = await User.query()
      .where('weekly_digest', true)
      .whereNotNull('email_verified_at')
      .select('id')

    if (!users.length) return

    await SendWeeklyDigests.dispatchMany(users.map((user) => ({ userId: user.id })))
  }

  private async send(user: User | null) {
    const opponent = user && (await trainingAdversary(user))
    if (!user?.weeklyDigest || !opponent) return

    const i18n = i18nManager.locale(user.locale)
    const sessions = await sessionsThisWeek(user)

    await sendMessage(user, 'weekly_digest', '/aujourdhui', {
      sessions: sessions.length,
      adversary: i18n.t(`ui.adversary.${opponent.adversary}.name`),
      count: opponent.currentCount,
      total: opponent.windowSize,
      date: DateTime.now().setLocale(user.locale).toLocaleString(),
    })
  }
}
