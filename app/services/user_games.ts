import Game from '#models/game'
import type User from '#models/user'
import { DateTime } from 'luxon'
import UserGame from '#models/user_game'
import type { Entitlements } from '#services/entitlements'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

/**
 * Parties que le joueur a le droit de voir.
 * Tout accès à une partie passe par ici.
 */
export function gamesOf(user: User) {
  return Game.query().whereIn('id', (query) =>
    query.from('user_games').select('game_id').where('user_id', user.id)
  )
}

/**
 * Parties comptées par la jauge, de la plus récente à la plus ancienne.
 * Les parties collées ne comptent pas car elles ne prouvent rien sur le joueur.
 */
export function gaugeGamesOf(user: User) {
  return gamesOf(user)
    .whereNotNull('chess_profile_id')
    .where('analysis_status', 'done')
    .orderBy('played_at', 'desc')
}

/** Nombre de parties relues ce mois-ci, dans le fuseau horaire du joueur. */
export async function monthlyGamesUsed(user: User, trx?: TransactionClientContract) {
  const start = DateTime.now().setZone(user.timezone).startOf('month')
  const [row] = await UserGame.query({ client: trx })
    .where('user_id', user.id)
    .whereIn('source', ['monthly', 'pgn'])
    .where('granted_at', '>=', start.toJSDate())
    .count('* as total')

  return Number(row.$extras.total)
}

/**
 * Relectures encore disponibles ce mois-ci.
 * Null veut dire illimité.
 */
export async function remainingGames(
  user: User,
  entitlements: Entitlements,
  trx?: TransactionClientContract
) {
  if (entitlements.monthlyGames === null) return null
  return Math.max(0, entitlements.monthlyGames - (await monthlyGamesUsed(user, trx)))
}
