import limiter from '@adonisjs/limiter/services/main'
import AnalysisRun from '#models/analysis_run'
import type { HttpContext } from '@adonisjs/core/http'
import { platformClient } from '#services/platforms/index'
import { profileLinkValidator } from '#validators/chess'
import GameTransformer from '#transformers/game_transformer'
import { gamesWithErrors } from '#services/games'
import { guestRun, isOver, RUN_COOKIE } from '#services/run_access'
import { PlatformUnavailable, type Platform } from '#services/platforms/types'
import {
  gaugesOfGames,
  linkProfile,
  runProgress,
  saveProfile,
  startGuestRun,
  startUserRun,
} from '#services/analysis_service'

/**
 * L'analyse des dernières parties, pour un joueur ou un visiteur. 
 * Une analyse appartient à un compte ou au porteur du cookie.
 */
export default class AnalysisRunsController {
  private async findRun(ctx: HttpContext) {
    const run = await AnalysisRun.findOrFail(ctx.params.id)
  
    if (ctx.auth.user && run.userId === ctx.auth.user.id) return run

    const guest = await guestRun(ctx)

    return guest?.id === run.id ? run : null
  }

  private async findPlayer(
    { session, i18n, request }: HttpContext,
    platform: Platform,
    username: string
  ) {
    const lookups = limiter.use({ requests: 20, duration: '1 hour' })
    const fail = (key: string) => {
      session.flashAll()
      session.flash('inputErrorsBag', {
        username: [i18n.t(`messages.${key}`, { platform: platformName(platform) })],
      })
      return null
    }

    try {
      const found = await lookups.attempt(`lookup_${request.ip()}`, async () => ({
        player: await platformClient(platform).findPlayer(username),
      }))
  
      if (!found) return fail('tooManyAnalyses')

      return found.player ?? fail('unknownPlayer')
    } catch (error) {
      if (error instanceof PlatformUnavailable) return fail('platformUnavailable')
      throw error
    }
  }

  /**
   * Cherche le joueur sur Lichess ou Chess.com, puis lance l'analyse de ses dernières parties.
   * Limité à 3 par heure pour un visiteur.
   *
   * @route POST /analyser
   */
  async store(ctx: HttpContext) {
    const { request, response, auth, session, i18n } = ctx
    const { platform, username } = await request.validateUsing(profileLinkValidator)
    const user = auth.user

    const quota = limiter.use({ requests: 3, duration: '1 hour' })
    const key = `guest_analysis_${request.ip()}`
    if (!user && (await quota.isBlocked(key))) {
      session.flashAll()
      session.flash('inputErrorsBag', { username: [i18n.t('messages.tooManyAnalyses')] })
      return response.redirect().back()
    }

    const player = await this.findPlayer(ctx, platform, username)
    if (!player) return response.redirect().back()
    const profile = await saveProfile(platform, player)

    if (user) {
      await linkProfile(user, profile)
      const run = await startUserRun(user, profile)
      await run.merge({ resultUnseen: true }).save()
      return response.redirect().toRoute('analysis.progress', { id: run.id })
    }

    await quota.increment(key)
    const { run, token } = await startGuestRun(profile)
    response.encryptedCookie(RUN_COOKIE, { id: run.id, token }, { maxAge: '30d' })
    return response.redirect().toRoute('analysis.progress', { id: run.id })
  }

  /**
   * Affiche l'avancement de l'analyse ou la raison de son échec. Mène à la révélation une fois
   * l'analyse terminée.
   *
   * @route GET /analyse-en-cours/:id
   */
  async progress(ctx: HttpContext) {
    const run = await this.findRun(ctx)
    if (!run) return ctx.response.redirect().toRoute('home')
  
    if (run.status === 'done') {
      return ctx.response.redirect().toRoute('analysis.reveal', { id: run.id })
    }

    if (run.status === 'failed') await run.merge({ resultUnseen: false }).save()

    return ctx.inertia.render('analysis/progress', {
      ...(await runProgress(run)),
      error: run.errorCode as 'no_games' | 'platform_unavailable' | null,
    })
  }

  /**
   * Dit si l'analyse est terminée (JSON). Appelée par les autres pages pendant que le joueur attend
   * ailleurs.
   *
   * @route GET /analyse-en-cours/:id/etat
   */
  async state(ctx: HttpContext) {
    const run = await this.findRun(ctx)
    if (!run) return ctx.response.notFound()
  
    return { over: isOver(run) }
  }

  /**
   * Révèle l'adversaire principal avec les parties où il apparaît et marque le résultat comme vu.
   *
   * @route GET /revelation/:id
   */
  async reveal(ctx: HttpContext) {
    const run = await this.findRun(ctx)

    if (!run) return ctx.response.redirect().toRoute('home')
    if (run.status !== 'done') {
      return ctx.response.redirect().toRoute('analysis.progress', { id: run.id })
    }

    await run.merge({ resultUnseen: false }).save()
    const { gauges, games } = await gaugesOfGames(run.gameIds)
    const adversary = run.mainAdversary
    const involved = adversary ? await gamesWithErrors(run.gameIds, adversary) : []

    return ctx.inertia.render('analysis/reveal', {
      adversary,
      count: adversary ? gauges[adversary].count : 0,
      total: games,
      games: GameTransformer.transform(involved),
    })
  }
}

export function platformName(platform: Platform) {
  return platform === 'lichess' ? 'Lichess' : 'Chess.com'
}
