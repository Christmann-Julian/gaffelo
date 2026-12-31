import { DateTime } from 'luxon'
import vine from '@vinejs/vine'
import type { Locale } from '#models/user'
import CourseProgress from '#models/course_progress'
import type { HttpContext } from '@adonisjs/core/http'
import { entitlementsOf } from '#services/entitlements'
import { allCourses, canFollow, findCourse } from '#services/courses'
import type { Adversary } from '#services/detection/types'
import { trainingAdversary } from '#services/training/training_service'

const COURSE_FOR: Record<Adversary, string> = {
  shadow: 'voir-la-menace-adverse',
  scatterbrain: 'voir-la-menace-adverse',
  fork: 'fourchettes-de-cavalier',
  fog: 'italienne-les-idees',
  nibbler: 'roi-et-pion-contre-roi',
}

const stepValidator = vine.create({
  step: vine.number().min(0).withoutDecimals(),
  answer: vine.string().maxLength(5),
})

/**
 * Les cours et les étapes déjà faites par le joueur.
 */
export default class CoursesController {
  /**
   * Liste les cours et propose celui qui travaille l'adversaire en cours.
   *
   * @route GET /cours
   */
  async index({ auth, inertia, i18n }: HttpContext) {
    const user = auth.user ?? null
    const locale = i18n.locale as Locale
    const entitlements = user && (await entitlementsOf(user))
    const progress = user ? await CourseProgress.query().where('user_id', user.id) : []
    const opponent = user && (await trainingAdversary(user))

    const list = await allCourses()
    const courses = list.map((course) => {
      const row = progress.find((item) => item.courseSlug === course.slug)
      return {
        slug: course.slug,
        category: course.category,
        title: course.title[locale],
        minElo: course.minElo,
        maxElo: course.maxElo,
        minutes: course.minutes,
        isFree: course.free,
        isOpen: canFollow(course, user, entitlements),
        isDone: !!row?.completedAt,
        progress: Math.round((100 * (row?.currentStep ?? 0)) / course.steps.length),
      }
    })
    const suggested =
      opponent && courses.find((item) => item.slug === COURSE_FOR[opponent.adversary])

    return inertia.render('courses/index', {
      courses,
      suggestion:
        opponent && suggested?.isOpen && !suggested.isDone
          ? {
              slug: suggested.slug,
              adversary: opponent.adversary,
              count: opponent.currentCount,
              total: opponent.windowSize,
            }
          : null,
    })
  }

  /**
   * Ouvre un cours là où le joueur s'était arrêté ou au début s'il est terminé. Un cours hors de
   * l'offre mène aux tarifs.
   *
   * @route GET /cours/:slug
   */
  async show({ auth, params, inertia, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const locale = i18n.locale as Locale
    const course = await findCourse(params.slug)

    if (!course) return response.redirect().toRoute('courses.index')
    if (!canFollow(course, user, await entitlementsOf(user))) {
      return response.redirect().toRoute('pricing')
    }

    const row = await CourseProgress.query()
      .where('user_id', user.id)
      .where('course_slug', course.slug)
      .first()

    return inertia.render('courses/lesson', {
      slug: course.slug,
      title: course.title[locale],
      category: course.category,
      minElo: course.minElo,
      maxElo: course.maxElo,
      startAt: row?.completedAt ? 0 : (row?.currentStep ?? 0),
      steps: course.steps.map((step) => ({
        fen: step.fen,
        lastMove: step.lastMove,
        arrow: step.arrow ?? null,
        say: step.say[locale],
        question: step.question[locale],
        choices: step.choices,
      })),
    })
  }

  /**
   * Vérifie la réponse à une étape (JSON) et enregistre l'avancement. Les étapes se font dans
   * l'ordre. La dernière seule ne termine pas le cours.
   *
   * @route POST /cours/:slug/reponse
   */
  async answer({ auth, params, request, response, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const { step, answer } = await request.validateUsing(stepValidator)
    const course = await findCourse(params.slug)
    const current = course?.steps[step]

    if (!course || !current || !canFollow(course, user, await entitlementsOf(user))) {
      return response.notFound()
    }

    const correct = answer === current.answer
    if (correct) {
      const row = await CourseProgress.firstOrNew(
        { userId: user.id, courseSlug: course.slug },
        { currentStep: 0 }
      )
      if (step === row.currentStep) row.currentStep = step + 1
      if (row.currentStep === course.steps.length) row.completedAt ??= DateTime.now()
      await row.save()
    }

    return { correct, explanation: correct ? current.explanation[i18n.locale as Locale] : null }
  }
}
