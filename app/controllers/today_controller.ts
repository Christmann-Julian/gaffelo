import db from '@adonisjs/lucid/services/db'
import AnalysisRun from '#models/analysis_run'
import UserAdversary from '#models/user_adversary'
import type { HttpContext } from '@adonisjs/core/http'
import { unseenRun } from '#services/run_access'
import { gaugeGamesOf } from '#services/user_games'
import { entitlementsOf } from '#services/entitlements'
import { GAUGE_WINDOW } from '#services/gauge/gauge'
import {
  activeSession,
  pathStep,
  sessionsThisWeek,
  sessionsToday,
  trainingAdversary,
  WEEKLY_GOAL,
} from '#services/training/training_service'

/**
 * La page quotidienne du joueur.
 */
export default class TodayController {
  /**
   * Affiche le chemin vers l'adversaire en cours, l'objectif de la semaine et les détours. Une
   * victoire ou une analyse pas encore vue passe d'abord.
   *
   * @route GET /aujourdhui
   */
  async show(ctx: HttpContext) {
    const { auth, inertia, response } = ctx
    const user = auth.getUserOrFail()

    const unseen = await unseenRun(ctx)
    if (unseen?.status === 'done') {
      return response.redirect().toRoute('analysis.reveal', { id: unseen.id })
    }

    const rows = await UserAdversary.query().where('user_id', user.id)
    const victory = rows.find((row) => row.status === 'defeated' && !row.victorySeenAt)
    if (victory) {
      return response.redirect().toRoute('victory.show', { adversary: victory.adversary })
    }

    const running = await AnalysisRun.query()
      .where('user_id', user.id)
      .whereIn('status', ['importing', 'analyzing'])
      .orderBy('created_at', 'desc')
      .first()
    const linked = await user.related('chessProfiles').query().first()
    const opponent = await trainingAdversary(user)
    const entitlements = await entitlementsOf(user)
    const active = await activeSession(user)
    const { dailySessions } = entitlements

    const games = await gaugeGamesOf(user).limit(GAUGE_WINDOW)
    const latest = games.map((game) => game.id)
    const week = await sessionsThisWeek(user)
    const openings = latest.length
      ? await db
          .from('games')
          .whereIn('id', latest)
          .whereNotNull('opening_name')
          .select(db.raw("split_part(opening_name, ':', 1) as name"))
          .count('* as total')
          .select(db.raw("count(*) filter (where result = 'loss') as losses"))
          .groupBy('name')
          .orderBy('losses', 'desc')
          .limit(1)
      : []

    const others = rows
      .filter((row) => row.adversary !== opponent?.adversary && row.currentCount > 0)
      .sort((a, b) => b.currentCount - a.currentCount)
      .slice(0, 2)

    return inertia.render('today', {
      state: opponent
        ? ('path' as const)
        : running
          ? ('analyzing' as const)
          : linked
            ? ('calm' as const)
            : ('link' as const),
      runId: running?.id ?? null,
      opponent: opponent && {
        adversary: opponent.adversary,
        start: opponent.startCount,
        count: opponent.currentCount,
        total: opponent.windowSize,
        defeated: opponent.status !== 'current',
      },
      step: opponent ? await pathStep(user, opponent) : 0,
      hasActiveSession: !!active,
      limitReached:
        !active && dailySessions !== null && (await sessionsToday(user)) >= dailySessions,
      canChoose: entitlements.chooseAdversary,
      week: { done: week.length, goal: WEEKLY_GOAL },
      detours: others.map((row) => ({
        adversary: row.adversary,
        count: row.currentCount,
        total: row.windowSize,
      })),
      opening: Number(openings[0]?.losses)
        ? {
            name: openings[0].name as string,
            losses: Number(openings[0].losses),
            total: Number(openings[0].total),
          }
        : null,
    })
  }
}
