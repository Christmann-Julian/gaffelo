import User from '#models/user'
import { test } from '@japa/runner'
import { createUser } from '#tests/helpers'
import UserAdversary from '#models/user_adversary'
import TrainingSession from '#models/training_session'
import testUtils from '@adonisjs/core/services/test_utils'
import { faceAdversary } from '#services/analysis_service'
import { gamesOf } from '#services/user_games'

/** Parcours du site avec les trois comptes de test, créés par le seeder. */
test.group('Demo accounts', (group) => {
  group.each.timeout(20_000)
  group.setup(async () => {
    const truncate = await testUtils.db().truncate()
    await testUtils.db().seed()
    return truncate
  })
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  /** Retrouve un compte de test par le début de son e-mail. */
  const find = (name: string) => User.findByOrFail('email', `${name}@gaffelo.com`)

  for (const name of ['admin', 'freeuser', 'subuser']) {
    /** Chaque compte se connecte, a le bon rôle et ouvre toutes les pages sans erreur. */
    test(`${name} logs in and opens every page`, async ({ client, assert }) => {
      const login = await client
        .post('/fr/connexion')
        .form({ email: `${name}@gaffelo.com`, password: name })
        .withCsrfToken()
        .redirects(0)
      login.assertHeader('location', '/fr/aujourdhui')

      const user = await find(name)
      assert.equal(user.role, name === 'admin' ? 'admin' : 'user')
      const game = await gamesOf(user).where('analysis_status', 'done').first()
      const pages = ['/fr/aujourdhui', '/fr/analyse', '/fr/analyse?filter=shadow', '/fr/progres']
      pages.push(
        '/fr/puzzles',
        '/fr/puzzles/serie?theme=fork',
        '/fr/cours',
        '/fr/compte',
        '/fr/tarifs'
      )
      pages.push('/fr/cours/voir-la-menace-adverse', '/fr/seance/limite', '/fr/relier-mes-parties')
      if (game) pages.push(`/fr/analyse/${game.id}`)
      for (const page of pages) {
        const response = await client.get(page).loginAs(user).redirects(0)
        assert.equal(response.status(), 200, `${name} ${page}`)
      }
    })
  }

  /**
   * Une séance gratuite a dix exercices, dont certains tirés des parties du joueur.
   * La solution n'arrive jamais dans le navigateur avant la réponse.
   * La séance ne fait pas bouger la jauge, et une seconde est refusée le même jour.
   */
  test('a session: ten exercises, gauge untouched, one a day', async ({ client, assert }) => {
    const user = await find('freeuser')
    /** Nombre de parties touchées par chaque adversaire du joueur. */
    const gauge = async () => {
      const rows = await UserAdversary.query().where('user_id', user.id).orderBy('adversary')
      return rows.map((row) => row.currentCount)
    }
    const before = await gauge()

    await client.post('/fr/seance').loginAs(user).withCsrfToken().redirects(0)
    const session = await TrainingSession.findByOrFail('userId', user.id)
    const exercises = await session.related('exercises').query()
    assert.lengthOf(exercises, 10)
    assert.isTrue(exercises.some((exercise) => exercise.gameMomentId))

    const page = await client.get(`/fr/seance/${session.id}`).loginAs(user).withInertia()
    assert.notProperty((page.body().props.exercises as object[])[0], 'solution')

    /** Envoie une action sur un exercice de la séance : une réponse ou la demande de solution. */
    const send = (position: number, action: string, body = {}) =>
      client
        .post(`/fr/seance/${session.id}/exercice/${position}/${action}`)
        .json(body)
        .loginAs(user)
        .withCsrfToken()

    const [first] = exercises
    const wrong = await send(1, 'reponse', { answer: 'a1a1' })
    assert.isFalse(wrong.body().correct)
    const right = await send(1, 'reponse', { answer: first.solution.accepted[0] })
    assert.isTrue(right.body().correct)
    for (let position = 2; position <= 10; position++) await send(position, 'solution')

    await session.refresh()
    assert.equal(session.status, 'finished')
    assert.equal(session.firstTryCount, 0)
    assert.deepEqual(await gauge(), before)
    const summary = await client.get(`/fr/seance/${session.id}/bilan`).loginAs(user).redirects(0)
    summary.assertStatus(200)
    const again = await client.post('/fr/seance').loginAs(user).withCsrfToken().redirects(0)
    again.assertHeader('location', '/fr/seance/limite')
  })

  /** Le bilan d'une séance est introuvable pour un autre joueur. */
  test('a session belongs to its player', async ({ client }) => {
    const owner = await find('subuser')
    const session = await TrainingSession.findByOrFail('userId', owner.id)
    const stranger = await createUser()
    const response = await client.get(`/fr/seance/${session.id}/bilan`).loginAs(stranger)
    response.assertStatus(404)
  })

  /**
   * Il n'y a qu'un adversaire en cours à la fois.
   * Premium permet d'en changer, l'offre gratuite non.
   */
  test('one adversary at a time, chosen by Premium players', async ({ client, assert }) => {
    const [free, premium] = [await find('freeuser'), await find('subuser')]
    /** Adversaires en cours du joueur. */
    const current = async (user: User) => {
      const rows = await UserAdversary.query().where({ user_id: user.id, status: 'current' })
      return rows.map((row) => row.adversary)
    }
    assert.deepEqual(await current(free), ['shadow'])
    for (const user of [free, premium]) {
      await client
        .post('/fr/adversaire')
        .form({ adversary: 'fog' })
        .loginAs(user)
        .withCsrfToken()
        .redirects(0)
    }
    assert.deepEqual(await current(free), ['shadow'])
    assert.deepEqual(await current(premium), ['fog'])
    await faceAdversary(premium, 'shadow')
    assert.deepEqual(await current(premium), ['shadow'])
  })
})
