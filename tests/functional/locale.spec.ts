import { test } from '@japa/runner'
import { createUser } from '#tests/helpers'
import testUtils from '@adonisjs/core/services/test_utils'

/** Les adresses en /fr et /en, et le choix de la langue. */
test.group('Languages', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  /**
   * Chaque page publique existe dans les deux langues, déclare la sienne et indique son adresse en anglais.
   */
  test('public pages exist in both languages', async ({ client, assert }) => {
    const pages = ['', '/tarifs', '/puzzles', '/cours', '/connexion', '/inscription']
    pages.push('/mentions-legales', '/confidentialite', '/conditions')
    for (const page of pages) {
      for (const locale of ['fr', 'en']) {
        const response = await client.get(`/${locale}${page}`).redirects(0)
        assert.equal(response.status(), 200, `/${locale}${page}`)
        assert.include(response.text(), `<html lang="${locale}">`)
        assert.match(response.text(), new RegExp(`hreflang="en" href="[^"]+/en${page}"`))
      }
    }
  })

  /** Les textes légaux s'affichent dans la langue de l'adresse. */
  test('legal texts follow the language', async ({ client }) => {
    const french = await client.get('/fr/confidentialite').withInertia()
    french.assertInertiaPropsContains({ locale: 'fr' })
    french.assertTextIncludes('CNIL (cnil.fr) si tu penses')
    const english = await client.get('/en/confidentialite').withInertia()
    english.assertInertiaPropsContains({ locale: 'en' })
    english.assertTextIncludes('Your rights')
  })

  /**
   * Une adresse sans langue mène à celle du navigateur pour un visiteur, à celle du compte pour un joueur.
   * Les filtres de l'adresse sont gardés.
   */
  test('an address without a language leads to the one of the player', async ({ client }) => {
    const visitor = await client.get('/cours').header('accept-language', 'en').redirects(0)
    visitor.assertHeader('location', '/en/cours')
    const user = await createUser()
    await user.merge({ locale: 'en' }).save()
    const player = await client.get('/analyse').qs({ filter: 'fork' }).loginAs(user).redirects(0)
    player.assertHeader('location', '/en/analyse?filter=fork')
  })

  /** Les redirections gardent la langue de l'adresse. */
  test('redirections stay in the language of the address', async ({ client }) => {
    const guest = await client.get('/en/aujourdhui').redirects(0)
    guest.assertHeader('location', '/en/connexion')
    const user = await createUser()
    const home = await client.get('/en').loginAs(user).redirects(0)
    home.assertHeader('location', '/en/aujourdhui')
  })

  /** Changer de langue garde la page et ses filtres, et le choix est enregistré dans le compte. */
  test('changing the language keeps the page and is remembered', async ({ client, assert }) => {
    const user = await createUser()
    const response = await client
      .post('/fr/langue')
      .header('referer', 'http://localhost/fr/analyse?filter=losses')
      .form({ locale: 'en' })
      .loginAs(user)
      .withCsrfToken()
      .withInertia()
      .redirects(0)
    response.assertHeader('x-inertia-location', '/en/analyse?filter=losses')
    await user.refresh()
    assert.equal(user.locale, 'en')
  })
})
