import type User from '#models/user'
import { answerValidator } from '#validators/chess'
import type { HttpContext } from '@adonisjs/core/http'
import TrainingSession from '#models/training_session'
import UserAdversary from '#models/user_adversary'
import { describeMove, toSan } from '#services/chess/position'
import ExerciseTransformer from '#transformers/exercise_transformer'
import {
  answerExercise,
  DailyLimitReached,
  finishSession,
  NoAdversary,
  PATH_STEPS,
  revealSolution,
  sessionsThisWeek,
  startSession,
  threatOf,
  WEEKLY_GOAL,
} from '#services/training/training_service'

/**
 * Les séances d'entraînement. Une séance est toujours lue à travers son propriétaire.
 */
export default class TrainingController {
  private find(user: User, id: string) {
    return TrainingSession.query().where('user_id', user.id).where('id', id).firstOrFail()
  }

  private async findExercise({ auth, params }: HttpContext) {
    const session = await this.find(auth.getUserOrFail(), params.id)
    const exercise = await session
      .related('exercises')
      .query()
      .where('position', params.position)
      .firstOrFail()
    return { session, exercise }
  }

  /**
   * Lance une séance contre l'adversaire en cours, ou mène à la limite du jour.
   *
   * @route POST /seance
   */
  async store({ auth, response }: HttpContext) {
    try {
      const session = await startSession(auth.getUserOrFail())
      return response.redirect().toRoute('training.show', { id: session.id })
    } catch (error) {
      if (error instanceof DailyLimitReached) return response.redirect().toRoute('training.limit')
      if (error instanceof NoAdversary) return response.redirect().toRoute('today')
      throw error
    }
  }

  /**
   * Annonce au joueur que ses séances du jour sont épuisées.
   *
   * @route GET /seance/limite
   */
  async limit({ inertia }: HttpContext) {
    return inertia.render('training/limit', {})
  }

  /**
   * Affiche les exercices d'une séance. Une séance terminée mène à son bilan.
   *
   * @route GET /seance/:id
   */
  async show({ auth, params, inertia, response }: HttpContext) {
    const session = await this.find(auth.getUserOrFail(), params.id)

    if (session.status === 'finished') {
      return response.redirect().toRoute('training.summary', { id: session.id })
    }

    return inertia.render('training/session', {
      id: session.id,
      adversary: session.adversary,
      exercises: ExerciseTransformer.transform(await session.related('exercises').query()),
    })
  }

  /**
   * Vérifie la réponse à un exercice (JSON). Le dernier exercice termine la séance.
   *
   * @route POST /seance/:id/exercice/:position/reponse
   */
  async answer(ctx: HttpContext) {
    const { answer } = await ctx.request.validateUsing(answerValidator)
    const { session, exercise } = await this.findExercise(ctx)

    if (exercise.solvedAt) return ctx.response.conflict()

    const result = await answerExercise(exercise, answer)

    if (result.done) await finishSession(session)

    return result
  }

  /**
   * Donne un indice (JSON). La pièce qui compte, pas la case où elle va.
   *
   * @route POST /seance/:id/exercice/:position/indice
   */
  async hint(ctx: HttpContext) {
    const { exercise } = await this.findExercise(ctx)

    if (!exercise.solvedAt) await exercise.merge({ hintUsed: true }).save()

    const { line, threat } = exercise.solution
    const move = exercise.type === 'target' && threat ? threat : line[exercise.step]

    return { square: move.slice(0, 2) }
  }

  /**
   * Donne la solution d'un exercice (JSON), qui ne compte alors plus comme réussi du premier coup.
   *
   * @route POST /seance/:id/exercice/:position/solution
   */
  async solution(ctx: HttpContext) {
    const { session, exercise } = await this.findExercise(ctx)
    const { line, threat, accepted } = exercise.solution
    const step = exercise.step

    await revealSolution(exercise)
    await finishSession(session)

    return {
      square: exercise.type === 'target' ? accepted[0] : null,
      move: exercise.type === 'target' ? threat : line[step],
      idea:
        exercise.type === 'target' && threat
          ? threatOf(exercise.fen, threat)
          : step === 0
            ? describeMove(exercise.fen, line[0])
            : null,
    }
  }

  /**
   * Affiche le bilan d'une séance terminée, avec une erreur à retenir.
   *
   * @route GET /seance/:id/bilan
   */
  async summary({ auth, params, inertia, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const session = await this.find(user, params.id)

    if (session.status === 'active') {
      return response.redirect().toRoute('training.show', { id: session.id })
    }

    const exercises = await session.related('exercises').query()
    const opponent = await UserAdversary.query()
      .where('user_id', user.id)
      .where('adversary', session.adversary)
      .firstOrFail()
    const week = await sessionsThisWeek(user)
    const own = exercises.filter((item) => item.gameMomentId && item.type !== 'target')
    const lesson = own.find((item) => !item.firstTry) ?? own[0] ?? null

    return inertia.render('training/summary', {
      adversary: session.adversary,
      firstTry: session.firstTryCount,
      total: exercises.length,
      step: session.step,
      steps: PATH_STEPS,
      week: { done: week.length, goal: WEEKLY_GOAL },
      gauge: { count: opponent.currentCount, total: opponent.windowSize },
      lesson: lesson && {
        fen: lesson.fen,
        lastMove: lesson.lastMove,
        move: lesson.solution.line[0],
        san: toSan(lesson.fen, lesson.solution.line[0]),
        idea: describeMove(lesson.fen, lesson.solution.line[0]),
      },
    })
  }
}
