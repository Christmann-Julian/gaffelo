import User from '#models/user'
import { test } from '@japa/runner'
import AnalysisRun from '#models/analysis_run'
import mail from '@adonisjs/mail/services/main'
import testUtils from '@adonisjs/core/services/test_utils'
import { gamesOf } from '#services/user_games'
import { createUser, fakePlatforms } from '#tests/helpers'
import { lichessGame } from '#tests/fixtures/platform_games'

/**
 * L'analyse, du pseudo au résultat.
 * Les tâches s'exécutent tout de suite : une courte partie passe par le vrai moteur.
 */
test.group('Analysis of a visitor', (group) => {
  group.each.timeout(60_000)
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => {
    mail.fake()
    return () => mail.restore()
  })

  /**
   * Un visiteur donne son pseudo et sa partie est analysée.
   * Lui seul peut voir le résultat, et il retrouve sa partie après son inscription.
   */
  test('from the username to the account', async ({ client, assert, test: current }) => {
    fakePlatforms(current, {
      'https://lichess.org/api/user/demo': {
        username: 'Demo',
        perfs: { rapid: { games: 3, rating: 1100 } },
      },
      'https://lichess.org/api/games/user/Demo': JSON.stringify(lichessGame('aaaaaaa1')),
    })
    const started = await client
      .post('/fr/analyser')
      .form({ platform: 'lichess', username: 'demo' })
      .withCsrfToken()
      .redirects(0)
    const run = await AnalysisRun.firstOrFail()
    started.assertHeader('location', `/fr/analyse-en-cours/${run.id}`)
    assert.equal(run.status, 'done')
    assert.lengthOf(run.gameIds, 1)

    const cookie = started.cookie('analysis')!.value
    const reveal = `/fr/revelation/${run.id}`
    const stranger = await client.get(reveal).redirects(0)
    stranger.assertHeader('location', '/fr')
    const visitor = await client.get(reveal).encryptedCookie('analysis', cookie).redirects(0)
    visitor.assertStatus(200)

    await client
      .post('/fr/inscription')
      .form({ email: 'visitor@example.com', password: 'secret-password', terms: 'on' })
      .encryptedCookie('analysis', cookie)
      .withCsrfToken()
      .redirects(0)
    const user = await User.findByOrFail('email', 'visitor@example.com')
    assert.lengthOf(await gamesOf(user), 1)
  })

  /**
   * Un joueur qui a quitté la page d'attente est prévenu de la fin de l'analyse, jusqu'à ce qu'il voie le résultat.
   * En attendant, « Aujourd'hui » l'y conduit.
   * Un visiteur, connu seulement par son cookie, est prévenu lui aussi.
   */
  test('whoever leaves the progress page is told when the result is ready', async ({
    client,
    assert,
    test: current,
  }) => {
    fakePlatforms(current, {
      'https://lichess.org/api/user/demo': {
        username: 'Demo',
        perfs: { rapid: { games: 3, rating: 1100 } },
      },
      'https://lichess.org/api/games/user/Demo': JSON.stringify(lichessGame('aaaaaaa1')),
    })
    const profile = { platform: 'lichess', username: 'demo' }
    const user = await createUser()
    await client.post('/fr/analyser').form(profile).loginAs(user).withCsrfToken().redirects(0)
    const run = await AnalysisRun.findByOrFail('user_id', user.id)
    const reveal = `/fr/revelation/${run.id}`
    const state = `/fr/analyse-en-cours/${run.id}/etat`
    /** Annonce de l'analyse, telle que la reçoit la page des puzzles. */
    const notice = async () => {
      const page = await client.get('/fr/puzzles/serie').loginAs(user).withInertia()
      return page.inertiaProps.analysis
    }

    await run.merge({ status: 'analyzing' }).save()
    assert.deepEqual(await notice(), { id: run.id, over: false })
    const waiting = await client.get(state).loginAs(user)
    waiting.assertBody({ over: false })
    const stranger = await client.get(state).loginAs(await createUser())
    stranger.assertStatus(404)

    await run.merge({ status: 'done' }).save()
    assert.deepEqual(await notice(), { id: run.id, over: true })
    const today = await client.get('/fr/aujourdhui').loginAs(user).redirects(0)
    today.assertHeader('location', reveal)

    const opened = await client.get(reveal).loginAs(user).withInertia()
    assert.isNull(opened.inertiaProps.analysis)
    assert.isNull(await notice())
    const after = await client.get('/fr/aujourdhui').loginAs(user).redirects(0)
    after.assertStatus(200)

    const started = await client.post('/fr/analyser').form(profile).withCsrfToken().redirects(0)
    const cookie = started.cookie('analysis')!.value
    const visit = await client
      .get('/fr/puzzles/serie')
      .encryptedCookie('analysis', cookie)
      .withInertia()
    assert.isTrue((visit.inertiaProps.analysis as { over: boolean }).over)
  })

  /** Un pseudo introuvable donne un message sous le champ, et aucune analyse n'est créée. */
  test('an unknown player gets a message', async ({ client, assert, test: current }) => {
    fakePlatforms(current, {})
    const response = await client
      .post('/fr/analyser')
      .form({ platform: 'lichess', username: 'nobody' })
      .withCsrfToken()
      .redirects(0)
    assert.property(response.flashMessage('inputErrorsBag'), 'username')
    assert.isNull(await AnalysisRun.first())
  })
})
