import { Chess } from 'chess.js'
import { judgeMoves } from '#services/detection/quality'
import { DateTime } from 'luxon'
import Game from '#models/game'
import AnalysisRun from '#models/analysis_run'
import type { HttpContext } from '@adonisjs/core/http'
import { entitlementsOf } from '#services/entitlements'
import type { Adversary } from '#services/detection/types'
import GameTransformer from '#transformers/game_transformer'
import { gamesOf, monthlyGamesUsed } from '#services/user_games'
import { trainingAdversary } from '#services/training/training_service'
import { describeMove, toSan } from '#services/chess/position'
import { whereAdversary, withErrorCount } from '#services/games'
import { gamesFilterValidator, pgnValidator } from '#validators/chess'
import { analyzeGames, grantGames, startUserRun } from '#services/analysis_service'

const PAGE_SIZE = 30

/**
 * Les parties du joueur et leur analyse.
 */
export default class GamesController {
  /**
   * Liste les parties, de la plus récente à la plus ancienne, par adversaire, résultat ou
   * ouverture, avec le quota du mois.
   *
   * @route GET /analyse
   */
  async index({ auth, request, inertia }: HttpContext) {
    const user = auth.getUserOrFail()
    const { filter = 'all', opening, page = 1 } = await gamesFilterValidator.validate(request.qs())
    const entitlements = await entitlementsOf(user)

    const query = withErrorCount(gamesOf(user)).orderBy('played_at', 'desc')
    if (filter === 'losses') query.where('result', 'loss')
    else if (filter !== 'all') whereAdversary(query, filter as Adversary)
    if (opening) query.whereRaw("split_part(opening_name, ':', 1) = ?", [opening])
    const games = await query.forPage(page, PAGE_SIZE + 1)

    const profiles = await user.related('chessProfiles').query().preload('chessProfile')
    const running = await AnalysisRun.query()
      .where('user_id', user.id)
      .whereIn('status', ['importing', 'analyzing'])
      .first()
    const opponent = await trainingAdversary(user)
    const [{ $extras: count }] = await gamesOf(user).count('* as total')

    return inertia.render('games/index', {
      games: GameTransformer.transform(games.slice(0, PAGE_SIZE)),
      total: Number(count.total),
      page,
      hasMore: games.length > PAGE_SIZE,
      filter,
      opening: opening ?? null,
      opponent: opponent?.adversary ?? null,
      profiles: profiles.map(({ chessProfile }) => ({
        platform: chessProfile.platform,
        lastSyncedAt: chessProfile.lastSyncedAt?.toISO() ?? null,
      })),
      isSyncing: !!running || games.some((game) => game.analysisStatus === 'pending'),
      quota:
        entitlements.monthlyGames === null
          ? null
          : { used: await monthlyGamesUsed(user), limit: entitlements.monthlyGames },
    })
  }

  /**
   * Affiche une partie analysée. La qualité des coups, les évaluations et les erreurs.
   *
   * @route GET /analyse/:id
   */
  async show({ auth, params, inertia, response }: HttpContext) {
    const game = await withErrorCount(gamesOf(auth.getUserOrFail()))
      .where('games.id', params.id)
      .preload('analysis')
      .preload('moments', (query) => query.where('kind', 'missed').orderBy('ply'))
      .firstOrFail()
    if (game.analysisStatus !== 'done') return response.redirect().toRoute('games.index')

    const mistakes = new Set(game.moments.map((moment) => moment.ply))
    const moves = judgeMoves(game.moves, game.analysis.evaluations, mistakes)

    return inertia.render('games/show', {
      game: GameTransformer.transform(game),
      moves,
      evaluations: game.analysis.evaluations.positions,
      moments: game.moments.map((moment) => ({
        ply: moment.ply,
        adversary: moment.adversary,
        san: toSan(moment.fen, moment.playedMove),
        best: toSan(moment.fen, moment.bestMove),
        refutation: moment.refutation
          ? describeMove(moves[moment.ply].fen, moment.refutation)
          : null,
      })),
    })
  }

  /**
   * Importe et analyse les dernières parties des comptes d'échecs reliés.
   *
   * @route POST /analyse/synchroniser
   */
  async sync({ auth, response, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const profiles = await user.related('chessProfiles').query().preload('chessProfile')

    if (!profiles.length) return response.redirect().toRoute('onboarding.link')
    for (const { chessProfile } of profiles) await startUserRun(user, chessProfile)
    session.flash('success', i18n.t('messages.syncStarted'))

    return response.redirect().back()
  }

  /**
   * Ajoute une partie collée en PGN et l'analyse. Elle compte dans le quota mais jamais dans la
   * jauge.
   *
   * @route POST /analyse/pgn
   */
  async paste({ auth, request, response, session, i18n }: HttpContext) {
    const user = auth.getUserOrFail()
    const { pgn, color } = await request.validateUsing(pgnValidator)
    const fail = (key: string) => {
      session.flash('inputErrorsBag', { pgn: [i18n.t(`messages.${key}`)] })
      return response.redirect().back()
    }

    const chess = new Chess()
    try {
      chess.loadPgn(pgn)
    } catch {
      return fail('invalidPgn')
    }

    const headers = chess.getHeaders()
    const moves = chess.history({ verbose: true })
    if (headers.SetUp === '1' || moves.length < 4 || moves.length > 400) return fail('invalidPgn')

    const winner = { '1-0': 'white', '0-1': 'black' }[headers.Result ?? '']
    const date = DateTime.fromFormat(headers.UTCDate ?? headers.Date ?? '', 'yyyy.MM.dd')
    const opponent = (color === 'white' ? headers.Black : headers.White)?.slice(0, 80)
    const game = await Game.create({
      ownerUserId: user.id,
      color,
      opponentName: opponent && opponent !== '?' ? opponent : i18n.t('messages.unknownOpponent'),
      result: !winner ? 'draw' : winner === color ? 'win' : 'loss',
      eco: headers.ECO?.slice(0, 3),
      openingName: headers.Opening?.slice(0, 160),
      moves: moves.map((move) => move.lan),
      playedAt: date.isValid ? date : DateTime.now(),
    })

    const [accepted] = await grantGames(user, [game.id], 'pgn')
    if (!accepted) {
      await game.delete()
      return fail('monthlyLimit')
    }

    await game.refresh()
    await analyzeGames([game])
    session.flash('success', i18n.t('messages.gameAdded'))

    return response.redirect().toRoute('games.index')
  }
}
