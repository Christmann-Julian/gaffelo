import { Chess } from 'chess.js'
import vine from '@vinejs/vine'
import type User from '#models/user'
import { readdir, readFile } from 'node:fs/promises'
import app from '@adonisjs/core/services/app'
import type { Infer } from '@vinejs/vine/types'
import { tryMove } from '#services/chess/position'
import type { Entitlements } from '#services/entitlements'

const text = () => vine.object({ fr: vine.string(), en: vine.string() })

const courseValidator = vine.create({
  order: vine.number(),
  category: vine.enum(['openings', 'tactics', 'strategy', 'endgames'] as const),
  free: vine.boolean(),
  minElo: vine.number(),
  maxElo: vine.number(),
  minutes: vine.number(),
  title: text(),
  steps: vine
    .array(
      vine.object({
        fen: vine.string(),
        lastMove: vine.string().nullable(),
        arrow: vine.string().optional(),
        say: text(),
        question: text(),
        choices: vine.array(vine.string()).minLength(2),
        answer: vine.string(),
        explanation: text(),
      })
    )
    .minLength(1),
})

export type Course = Infer<typeof courseValidator> & { slug: string }

let courses: Promise<Course[]> | undefined

/**
 * Lit et vérifie tous les cours. Format du fichier, coups légaux et bonne réponse parmi les choix.
 */
async function load() {
  const folder = app.makePath('content/courses')
  const entries = await readdir(folder)
  const files = entries.filter((file) => file.endsWith('.json'))
  const loaded = await Promise.all(
    files.map(async (file) => {
      const course = await courseValidator.validate(
        JSON.parse(await readFile(`${folder}/${file}`, 'utf8'))
      )
      for (const step of course.steps) {
        const legal = step.choices.every((move) => tryMove(new Chess(step.fen), move))
        if (!legal || !step.choices.includes(step.answer)) {
          throw new Error(`Course ${file}: a step has an illegal move or no valid answer`)
        }
      }
      return { ...course, slug: file.replace('.json', '') }
    })
  )

  return loaded.sort((a, b) => a.order - b.order)
}

/**
 * Tous les cours, dans l'ordre.
 * Ils sont dans le dépôt. Un cours mal écrit fait échouer les tests et la première page affichée.
 */
export function allCourses() {
  return (courses ??= load())
}

/**
 * Cherche un cours par son nom dans l'adresse.
 * Renvoie null s'il n'existe pas.
 */
export async function findCourse(slug: string) {
  const list = await allCourses()
  return list.find((course) => course.slug === slug) ?? null
}

/**
 * Dit si un joueur peut suivre un cours. Il faut un compte, et l'offre Premium si le cours est
 * payant.
 */
export function canFollow(course: Course, user: User | null, entitlements: Entitlements | null) {
  return !!user && (course.free || !!entitlements?.allCourses)
}
