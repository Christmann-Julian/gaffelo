import { test } from '@japa/runner'
import { readdir, readFile } from 'node:fs/promises'
import app from '@adonisjs/core/services/app'
import { allCourses } from '#services/courses'

/** Met les textes à plat : « a.b.c » devient la clé de chaque texte. */
function flatten(value: object, prefix = ''): Record<string, string> {
  return Object.assign(
    {},
    ...Object.entries(value).map(([key, item]) =>
      typeof item === 'object' ? flatten(item, `${prefix}${key}.`) : { [prefix + key]: item }
    )
  )
}

/** Chaque clé suivie des variables de son texte, dans un ordre stable. */
const outline = (texts: Record<string, string>) =>
  Object.entries(texts)
    .map(([key, text]) => {
      const variables = (text.match(/\{\s*\w+/g) ?? []).map((match) => match.slice(1).trim())
      return [key, ...[...new Set(variables)].sort()].join(' ')
    })
    .sort()

/**
 * Les textes du site et les cours.
 * Le délai est allongé : ces nombreux petits fichiers sont lents à lire à travers Docker.
 */
test.group('Content', (group) => {
  group.each.timeout(10_000)

  /** Le français et l'anglais ont les mêmes clés, avec les mêmes variables. */
  test('French and English have the same texts and variables', async ({ assert }) => {
    for (const file of await readdir(app.languageFilesPath('fr'))) {
      /** Lit le fichier de textes dans cette langue. */
      const read = async (locale: string) =>
        flatten(JSON.parse(await readFile(app.languageFilesPath(locale, file), 'utf8')))
      const [fr, en] = await Promise.all([read('fr'), read('en')])
      assert.deepEqual(outline(en), outline(fr), file)
    }
  })

  /** Tous les cours sont valides, et au moins un est gratuit. */
  test('courses are valid, with at least one free course', async ({ assert }) => {
    const courses = await allCourses()
    assert.isNotEmpty(courses)
    assert.isTrue(courses.some((course) => course.free))
  })
})
