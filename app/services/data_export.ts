import type User from '#models/user'
import db from '@adonisjs/lucid/services/db'
import { gamesOf } from '#services/user_games'

const TABLES = [
  'user_adversaries',
  'gauge_snapshots',
  'training_sessions',
  'puzzle_attempts',
  'survival_runs',
  'course_progress',
  'user_trophies',
  'subscriptions',
  'payments',
]

/** Tout ce que le site sait d'un joueur, pour le bouton « Télécharger mes données ». */
export async function exportData(user: User) {
  const { password, stripeCustomerId, ...account } = user.serialize()
  const profiles = await user.related('chessProfiles').query().preload('chessProfile')
  const games = await gamesOf(user).orderBy('played_at', 'desc')
  const tables: Record<string, unknown[]> = {}

  for (const table of TABLES) tables[table] = await db.from(table).where('user_id', user.id)

  return {
    account,
    chess_profiles: profiles.map(({ chessProfile }) => ({
      platform: chessProfile.platform,
      username: chessProfile.username,
    })),
    games: games.map((game) => ({
      played_at: game.playedAt.toISO(),
      opponent: game.opponentName,
      color: game.color,
      result: game.result,
      opening: game.openingName,
      moves: game.moves,
    })),
    ...tables,
  }
}
