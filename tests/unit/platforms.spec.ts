import { test } from '@japa/runner'
import { chessCom } from '#services/platforms/chess_com'
import { lichess } from '#services/platforms/lichess'
import { PlatformHttp } from '#services/platforms/http'
import { PlatformUnavailable } from '#services/platforms/types'
import { chessComGame, lichessGame } from '#tests/fixtures/platform_games'
import { fakePlatforms } from '#tests/helpers'

/** La lecture de Lichess et Chess.com, avec des réponses enregistrées. */
test.group('Platforms', () => {
  /**
   * Trouve un joueur et son classement dans une cadence où il a vraiment joué.
   * Un pseudo inconnu ne donne rien.
   */
  test('Lichess: finds a player and their rating', async ({ test: current, assert }) => {
    fakePlatforms(current, {
      'https://lichess.org/api/user/demo': {
        username: 'Demo',
        perfs: { rapid: { games: 0, rating: 1500 }, blitz: { games: 12, rating: 1180 } },
      },
    })
    assert.deepEqual(await lichess.findPlayer('demo'), { username: 'Demo', rating: 1180 })
    assert.isNull(await lichess.findPlayer('nobody'))
  })

  /** Écarte les variantes et les parties trop courtes, et lit correctement celle qui reste. */
  test('Lichess: keeps standard games of 10 moves or more', async ({ test: current, assert }) => {
    const games = [
      lichessGame('aaaaaaa1'),
      { ...lichessGame('aaaaaaa2'), variant: 'chess960' },
      { ...lichessGame('aaaaaaa3'), moves: 'e4 e5' },
    ]
    fakePlatforms(current, {
      'https://lichess.org/api/games/user/Demo': games.map((g) => JSON.stringify(g)).join('\n'),
    })
    const [game, ...others] = await lichess.latestGames('Demo', 20)
    assert.isEmpty(others)
    assert.containsSubset(game, {
      externalId: 'aaaaaaa1',
      color: 'white',
      result: 'win',
      opponentName: 'Rival',
      eco: 'C50',
    })
    assert.equal(game.moves[0], 'e2e4')
  })

  /** Lit les archives du mois et écarte les parties en bullet. */
  test('Chess.com: reads the monthly archives', async ({ test: current, assert }) => {
    const base = 'https://api.chess.com/pub/player/demo'
    fakePlatforms(current, {
      [`${base}/games/archives`]: { archives: [`${base}/games/2026/12`] },
      [`${base}/games/2026/12`]: {
        games: [chessComGame, { ...chessComGame, time_class: 'bullet' }],
      },
    })
    const [game, ...others] = await chessCom.latestGames('Demo', 20)
    assert.isEmpty(others)
    assert.containsSubset(game, {
      color: 'black',
      result: 'loss',
      opponentName: 'Rival',
      openingName: 'Italian Game',
    })
  })

  /**
   * Après une réponse 429, plus aucune demande ne part pendant un moment, même vers une autre adresse.
   */
  test('stops asking for a while after a 429', async ({ test: current, assert }) => {
    fakePlatforms(current, { 'https://example.com/busy': 429, 'https://example.com/ok': 'ok' })
    const http = new PlatformHttp()
    /** Demande une adresse, avec un délai court. */
    const get = (url: string) => http.get(url, { timeout: 1000 })
    await assert.rejects(() => get('https://example.com/busy'), PlatformUnavailable as never)
    await assert.rejects(() => get('https://example.com/ok'), PlatformUnavailable as never)
  })
})
