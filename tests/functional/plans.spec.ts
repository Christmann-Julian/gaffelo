import Game from '#models/game'
import type User from '#models/user'
import { DateTime } from 'luxon'
import { test } from '@japa/runner'
import { createUser } from '#tests/helpers'
import ChessProfile from '#models/chess_profile'
import { grantGames } from '#services/analysis_service'
import { gamesOf } from '#services/user_games'
import { planOf } from '#services/entitlements'
import testUtils from '@adonisjs/core/services/test_utils'

/** Numéro du prochain compte d'échecs, pour que chaque pseudo soit unique. */
let sequence = 0

/** Crée des parties sur un nouveau compte d'échecs et renvoie leurs identifiants. */
async function createGames(count: number) {
  const profile = await ChessProfile.create({
    platform: 'lichess',
    username: `profile${++sequence}`,
  })
  const games = await Game.createMany(
    Array.from({ length: count }, (_, index) => ({
      chessProfileId: profile.id,
      externalId: `game-${index}`,
      color: 'white' as const,
      result: 'win' as const,
      opponentName: 'Rival',
      moves: ['e2e4'],
      playedAt: DateTime.now(),
    }))
  )
  const saved = await Game.query().where('chess_profile_id', profile.id)
  return saved.slice(0, games.length).map((game) => game.id)
}

/** Propose de nouvelles parties au joueur et renvoie combien son offre en accepte. */
async function grant(user: User, count: number) {
  const accepted = await grantGames(user, await createGames(count))
  return accepted.length
}

/** Les droits de chaque offre, vérifiés par le serveur. */
test.group('Plans', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  /** Offre gratuite : 20 parties au départ, puis 5 par mois. */
  test('free: 20 games at first, then 5 a month', async ({ assert }) => {
    const user = await createUser()
    assert.equal(await grant(user, 25), 20)
    assert.equal(await grant(user, 3), 3)
    assert.equal(await grant(user, 10), 2)
    assert.equal(await grant(user, 10), 0)
  })

  /** Premium : 100 parties au départ, puis sans limite. */
  test('premium: 100 games at first, then no limit', async ({ assert }) => {
    const user = await createUser({ premium: true })
    assert.equal(await grant(user, 110), 100)
    assert.equal(await grant(user, 30), 30)
  })

  /** Un abonnement annulé ramène à l'offre gratuite. */
  test('a canceled subscription gives the free plan', async ({ assert }) => {
    const user = await createUser({ premium: true })
    assert.equal(await planOf(user), 'premium')
    await user.related('subscription').query().update({ status: 'canceled' })
    assert.equal(await planOf(user), 'free')
  })

  /**
   * Une partie est introuvable pour un joueur à qui elle n'appartient pas, même s'il connaît son adresse.
   */
  test('a game is only visible to the players who own it', async ({ assert, client }) => {
    const [owner, stranger] = [await createUser(), await createUser()]
    const [id] = await grantGames(owner, await createGames(1))
    assert.lengthOf(await gamesOf(owner), 1)
    assert.lengthOf(await gamesOf(stranger), 0)
    const response = await client.get(`/fr/analyse/${id}`).loginAs(stranger)
    response.assertStatus(404)
  })

  /**
   * Un cours payant est refusé à un joueur gratuit, page comme réponses, et ouvert avec Premium.
   */
  test('paid courses are refused by the server', async ({ client }) => {
    const free = await createUser()
    const premium = await createUser({ premium: true })
    const address = '/fr/cours/bon-et-mauvais-fou'
    const refused = await client.get(address).loginAs(free).redirects(0)
    refused.assertStatus(302)
    const answer = await client
      .post(`${address}/reponse`)
      .json({ answer: 'f1g2', step: 0 })
      .loginAs(free)
      .withCsrfToken()
      .redirects(0)
    answer.assertStatus(404)
    const allowed = await client.get(address).loginAs(premium).redirects(0)
    allowed.assertStatus(200)
  })
})
