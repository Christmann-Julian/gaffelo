import { DateTime } from 'luxon'
import { Job } from '@adonisjs/queue'
import db from '@adonisjs/lucid/services/db'
import type { JobOptions } from '@adonisjs/queue/types'

const TOKEN_DAYS = 7

/**
 * Supprime les données périmées. Analyses de visiteurs, liens reçus par e-mail, sessions et
 * comptes d'échecs que plus personne ne peut voir avec leurs parties.
 *
 * @queue background
 * @schedule Tous les jours à 3 h (Paris)
 */
export default class PurgeExpiredData extends Job<Record<string, never>> {
  static options: JobOptions = { queue: 'background', maxRetries: 1 }

  /**
   * Efface tout ce qui a expiré. Les liens sont gardés 7 jours de plus.
   */
  async execute() {
    const now = DateTime.now()
    await db.from('analysis_runs').where('expires_at', '<', now.toJSDate()).delete()
    await db
      .from('auth_tokens')
      .where('expires_at', '<', now.minus({ days: TOKEN_DAYS }).toJSDate())
      .delete()
    await db.from('sessions').where('expires_at', '<', now.toJSDate()).delete()
    await db
      .from('chess_profiles')
      .whereNotExists((query) =>
        query.from('user_chess_profiles').whereColumn('chess_profile_id', 'chess_profiles.id')
      )
      .whereNotExists((query) =>
        query.from('analysis_runs').whereColumn('chess_profile_id', 'chess_profiles.id')
      )
      .whereNotExists((query) =>
        query
          .from('user_games')
          .join('games', 'games.id', 'user_games.game_id')
          .whereColumn('games.chess_profile_id', 'chess_profiles.id')
      )
      .delete()
  }
}
