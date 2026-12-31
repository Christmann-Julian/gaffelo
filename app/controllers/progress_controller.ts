import { DateTime } from 'luxon'
import UserTrophy from '#models/user_trophy'
import UserAdversary from '#models/user_adversary'
import type { HttpContext } from '@adonisjs/core/http'
import TrainingSession from '#models/training_session'
import { adversaryValidator } from '#validators/chess'
import { entitlementsOf } from '#services/entitlements'
import { GAUGE_GOAL } from '#services/gauge/gauge'
import { faceAdversary, parriedThreats } from '#services/analysis_service'
import { sessionsThisWeek, WEEKLY_GOAL } from '#services/training/training_service'

/**
 * Les progrès du joueur face aux cinq adversaires.
 */
export default class ProgressController {
  /**
   * Affiche les adversaires, les trophées, la semaine et les séances passées. Pour un compte
   * gratuit, les séances anciennes sont masquées, pas supprimées.
   *
   * @route GET /progres
   */
  async show({ auth, inertia }: HttpContext) {
    const user = auth.getUserOrFail()
    const { chooseAdversary, historyDays } = await entitlementsOf(user)
    const rows = await UserAdversary.query().where('user_id', user.id)
    const trophies = await UserTrophy.query().where('user_id', user.id)
    const week = await sessionsThisWeek(user)

    const historyQuery = TrainingSession.query()
      .where('user_id', user.id)
      .where('status', 'finished')
      .orderBy('finished_at', 'desc')
      .limit(100)
    if (historyDays !== null) {
      historyQuery.where(
        'finished_at',
        '>=',
        DateTime.now().minus({ days: historyDays }).toJSDate()
      )
    }

    const history = await historyQuery

    return inertia.render('progress', {
      canChoose: chooseAdversary,
      adversaries: rows.map((row) => ({
        adversary: row.adversary,
        status: row.status,
        start: row.startCount,
        count: row.currentCount,
        total: row.windowSize,
        isCalm: row.status === 'waiting' && row.currentCount <= GAUGE_GOAL,
      })),
      week: week.map((session) => session.firstTryCount),
      weeklyGoal: WEEKLY_GOAL,
      trophies: trophies.map((row) => row.trophy),
      parried: await parriedThreats(user),
      defeated: rows.filter((row) => row.defeatedAt).map((row) => row.adversary),
      history: history.map((session) => ({
        id: session.id,
        adversary: session.adversary,
        firstTry: session.firstTryCount,
        finishedAt: session.finishedAt!.toISO()!,
      })),
    })
  }

  /**
   * Choisit l'adversaire à affronter. Réservé aux offres qui le permettent.
   *
   * @route POST /adversaire
   */
  async face({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { adversary } = await request.validateUsing(adversaryValidator)
    const { chooseAdversary } = await entitlementsOf(user)

    if (!chooseAdversary) return response.redirect().toRoute('pricing')

    const row = await UserAdversary.query()
      .where('user_id', user.id)
      .where('adversary', adversary)
      .firstOrFail()

    if (row.status === 'waiting' && row.currentCount > GAUGE_GOAL) {
      await faceAdversary(user, adversary)
    }

    return response.redirect().toRoute('today')
  }

  /**
   * Fête la victoire sur un adversaire et la marque comme vue.
   *
   * @route GET /victoire/:adversary
   */
  async victory({ auth, params, inertia, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const row = await UserAdversary.query()
      .where('user_id', user.id)
      .where('adversary', params.adversary)
      .where('status', 'defeated')
      .first()

    if (!row) return response.redirect().toRoute('today')
    if (!row.victorySeenAt) await row.merge({ victorySeenAt: DateTime.now() }).save()

    const trophy = await UserTrophy.query()
      .where('user_id', user.id)
      .whereIn('trophy', ['first_win', 'fine_catch'])
      .orderBy('id', 'desc')
      .first()

    const { chooseAdversary } = await entitlementsOf(user)

    return inertia.render('victory', {
      adversary: row.adversary,
      start: row.startCount,
      count: row.currentCount,
      total: row.windowSize,
      trophy: trophy?.trophy ?? null,
      canChoose: chooseAdversary,
    })
  }
}
