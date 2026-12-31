import User from '#models/user'
import { test } from '@japa/runner'
import { createUser } from '#tests/helpers'
import { createToken } from '#services/accounts'
import mail from '@adonisjs/mail/services/main'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Inscription, connexion, mot de passe et suppression du compte.
 * Aucun e-mail n'est envoyé.
 */
test.group('Accounts', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => {
    mail.fake()
    return () => mail.restore()
  })

  /**
   * Formulaire d'inscription valide.
   * Les majuscules de l'e-mail doivent disparaître à l'enregistrement.
   */
  const signup = { email: 'New@Example.com', password: 'secret-password', terms: 'on' }

  /** L'inscription crée un joueur, bloqué sur la confirmation de son e-mail. */
  test('signup creates a player who still has to confirm the email', async ({ client, assert }) => {
    const response = await client.post('/fr/inscription').form(signup).withCsrfToken().redirects(0)
    response.assertHeader('location', '/fr/verifier-email')
    const user = await User.findByOrFail('email', 'new@example.com')
    assert.equal(user.role, 'user')
    assert.isNull(user.emailVerifiedAt)

    const today = await client.get('/fr/aujourdhui').loginAs(user).redirects(0)
    today.assertHeader('location', '/fr/verifier-email')
  })

  /** Un rôle ajouté au formulaire d'inscription est ignoré. */
  test('the role cannot be chosen from the form', async ({ client, assert }) => {
    await client
      .post('/fr/inscription')
      .form({ ...signup, role: 'admin' })
      .withCsrfToken()
      .redirects(0)
    const user = await User.findByOrFail('email', 'new@example.com')
    assert.equal(user.role, 'user')
  })

  /**
   * Un e-mail déjà pris donne la même réponse qu'un nouveau, sans créer de second compte.
   * Personne ne peut ainsi savoir qui est inscrit.
   */
  test('an email already used gets the same answer', async ({ client, assert }) => {
    const user = await createUser()
    const response = await client
      .post('/fr/inscription')
      .form({ ...signup, email: user.email })
      .withCsrfToken()
      .redirects(0)
    response.assertHeader('location', '/fr/verifier-email')
    assert.lengthOf(await User.query().where('email', user.email), 1)
  })

  /** Le lien de confirmation valide l'e-mail, puis ne marche plus. */
  test('a confirmation link works once', async ({ client, assert }) => {
    const user = await createUser()
    await user.merge({ emailVerifiedAt: null }).save()
    const link = `/fr/verifier-email/${await createToken(user, 'verify_email')}`
    const first = await client.get(link).redirects(0)
    first.assertHeader('location', '/fr/email-verifie')
    await user.refresh()
    assert.isNotNull(user.emailVerifiedAt)
    const second = await client.get(link).redirects(0)
    second.assertHeader('location', '/fr/connexion')
  })

  /**
   * Le bon mot de passe connecte, un mauvais donne un message, et la déconnexion ramène à l'accueil.
   */
  test('login, wrong password, logout', async ({ client }) => {
    const user = await createUser()
    /** Envoie le formulaire de connexion avec ce mot de passe. */
    const login = (password: string) =>
      client
        .post('/fr/connexion')
        .form({ email: user.email, password })
        .withCsrfToken()
        .redirects(0)
    const good = await login('secret-password')
    good.assertHeader('location', '/fr/aujourdhui')
    const bad = await login('wrong-password')
    bad.assertFlashMessage('errorsBag', {
      E_INVALID_CREDENTIALS: 'E-mail ou mot de passe incorrect',
    })
    const out = await client.post('/fr/deconnexion').loginAs(user).withCsrfToken().redirects(0)
    out.assertHeader('location', '/fr')
  })

  /** Après une réinitialisation, seul le nouveau mot de passe est accepté. */
  test('a new password replaces the old one', async ({ client, assert }) => {
    const user = await createUser()
    const token = await createToken(user, 'reset_password')
    await client
      .post(`/fr/nouveau-mot-de-passe/${token}`)
      .form({ password: 'another-password', passwordConfirmation: 'another-password' })
      .withCsrfToken()
      .redirects(0)
    await User.verifyCredentials(user.email, 'another-password')
    await assert.rejects(() => User.verifyCredentials(user.email, 'secret-password'))
  })

  /** Le compte n'est supprimé qu'avec le bon mot de passe. */
  test('deleting the account asks for the password', async ({ client, assert }) => {
    const user = await createUser()
    /** Demande la suppression du compte avec ce mot de passe. */
    const remove = (password: string) =>
      client.delete('/fr/compte').form({ password }).loginAs(user).withCsrfToken().redirects(0)
    await remove('wrong-password')
    assert.isNotNull(await User.find(user.id))
    await remove('secret-password')
    assert.isNull(await User.find(user.id))
  })
})
