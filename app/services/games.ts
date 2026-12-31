import Game from '#models/game'
import db from '@adonisjs/lucid/services/db'
import type { Adversary } from '#services/detection/types'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'

type GameQuery = ModelQueryBuilderContract<typeof Game, Game>

/** Ajoute le nombre d'erreurs à chaque partie de la requête. */
export function withErrorCount(query: GameQuery) {
  return query
    .select('games.*')
    .select(
      db.raw(
        '(select error_count from game_analyses where game_analyses.game_id = games.id) as error_count'
      )
    )
}

/** Garde seulement les parties où un adversaire apparaît. */
export function whereAdversary(query: GameQuery, adversary: Adversary) {
  return query.whereIn('games.id', (sub) =>
    sub.from('game_moments').select('game_id').where({ adversary, kind: 'missed' })
  )
}

/** Parties d'une liste où un adversaire apparaît, de la plus récente à la plus ancienne. */
export function gamesWithErrors(ids: string[], adversary: Adversary) {
  const query = Game.query().whereIn('games.id', ids).orderBy('played_at', 'desc').limit(20)
  return whereAdversary(withErrorCount(query), adversary)
}
