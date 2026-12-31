import { DateTime } from 'luxon'
import Game from '#models/game'
import User from '#models/user'
import UserGame from '#models/user_game'
import AnalyzeGame from '#jobs/analyze_game'
import ImportGames from '#jobs/import_games'
import GameMoment from '#models/game_moment'
import GameAnalysis from '#models/game_analysis'
import AnalysisRun from '#models/analysis_run'
import ChessProfile from '#models/chess_profile'
import db from '@adonisjs/lucid/services/db'
import UserTrophy, { type Trophy } from '#models/user_trophy'
import UserAdversary from '#models/user_adversary'
import GaugeSnapshot from '#models/gauge_snapshot'
import UserChessProfile from '#models/user_chess_profile'
import { platformClient } from '#services/platforms/index'
import type { GameEvaluation } from '#services/engine/evaluate_game'
import { detectMoments, DETECTOR_VERSION } from '#services/detection/index'
import { hashToken, randomToken } from '#services/tokens'
import { ADVERSARIES, type Adversary } from '#services/detection/types'
import type { ImportedGame, Platform, PlatformPlayer } from '#services/platforms/types'
import { entitlementsOf, GUEST_REVIEW_GAMES } from '#services/entitlements'
import { gamesOf, gaugeGamesOf, remainingGames } from '#services/user_games'
import {
  computeGauges,
  GAUGE_WINDOW,
  mainAdversary,
  nextStatus,
  type Gauges,
} from '#services/gauge/gauge'

/** Durée de conservation de l'analyse d'un visiteur, en jours. */
const GUEST_RUN_DAYS = 30
/** Nombre de menaces parées pour gagner le trophée. */
const PARRIED_THREATS_FOR_TROPHY = 5

/** Enregistre un compte d'échecs, ou met à jour son classement. */
export async function saveProfile(platform: Platform, player: PlatformPlayer) {
  const existing = await ChessProfile.query()
    .where('platform', platform)
    .whereRaw('lower(username) = ?', [player.username.toLowerCase()])
    .first()
  const profile = existing ?? new ChessProfile()

  return profile.merge({ platform, username: player.username, rating: player.rating }).save()
}

/**
 * Lance l'analyse demandée par un visiteur.
 * Le jeton va dans un cookie : c'est la seule clé du résultat.
 */
export async function startGuestRun(profile: ChessProfile) {
  const token = randomToken()
  const run = await AnalysisRun.create({
    chessProfileId: profile.id,
    guestTokenHash: hashToken(token),
    status: 'importing',
    gameIds: [],
    resultUnseen: true,
    expiresAt: DateTime.now().plus({ days: GUEST_RUN_DAYS }),
  })

  await ImportGames.dispatch({ runId: run.id })

  return { run, token }
}

/** Relie un compte d'échecs au joueur, un seul par plateforme. */
export async function linkProfile(user: User, profile: ChessProfile) {
  await UserChessProfile.updateOrCreate(
    { userId: user.id, platform: profile.platform },
    { chessProfileId: profile.id }
  )
}

/** Lance l'analyse des parties d'un joueur, ou renvoie celle déjà en cours. */
export async function startUserRun(user: User, profile: ChessProfile, background = false) {
  const running = await AnalysisRun.query()
    .where('user_id', user.id)
    .where('chess_profile_id', profile.id)
    .whereIn('status', ['importing', 'analyzing'])
    .where('created_at', '>', DateTime.now().minus({ hours: 1 }).toJSDate())
    .first()

  if (running) return running

  const run = await AnalysisRun.create({
    userId: user.id,
    chessProfileId: profile.id,
    status: 'importing',
    gameIds: [],
  })

  await ImportGames.dispatch({ runId: run.id }).toQueue(background ? 'background' : 'interactive')

  return run
}

/**
 * Rattache l'analyse d'un visiteur au compte qu'il vient de créer.
 * L'analyse est relue à la fin. Le worker a pu la terminer entre-temps.
 */
export async function claimGuestRun(user: User, run: AnalysisRun) {
  const profile = await ChessProfile.findOrFail(run.chessProfileId)
  await linkProfile(user, profile)
  await run.merge({ userId: user.id, guestTokenHash: null, expiresAt: null }).save()
  await grantGames(user, run.gameIds)
  await run.refresh()
  if (run.status === 'done') await refreshAdversaries(user, run.id)
}

/**
 * Donne accès à des parties, dans les limites de l'offre.
 * Renvoie celles qui sont acceptées.
 * La ligne du joueur est verrouillée. Deux demandes simultanées ne dépassent pas le quota.
 */
export async function grantGames(user: User, gameIds: string[], source?: 'pgn') {
  if (!gameIds.length) return []
  return db.transaction(async (trx) => {
    await User.query({ client: trx }).where('id', user.id).forUpdate().firstOrFail()
    const entitlements = await entitlementsOf(user)

    const owned = await UserGame.query({ client: trx }).where('user_id', user.id)
    const ownedIds = new Set(owned.map((row) => row.gameId))
    const candidates = gameIds.filter((id) => !ownedIds.has(id))

    const signup = owned.filter((row) => row.source !== 'pgn').length
    const firstReview = source ? 0 : Math.max(0, entitlements.firstReviewGames - signup)
    const isFirst = !source && !owned.some((row) => row.source !== 'pgn')
    const remaining = await remainingGames(user, entitlements, trx)

    const accepted = isFirst
      ? candidates.slice(0, firstReview)
      : remaining === null
        ? candidates
        : candidates.slice(0, remaining)

    await UserGame.createMany(
      accepted.map((gameId) => ({
        userId: user.id,
        gameId,
        source:
          source ??
          (isFirst
            ? ('signup' as const)
            : remaining === null
              ? ('premium' as const)
              : ('monthly' as const)),
        grantedAt: DateTime.now(),
      })),
      { client: trx }
    )
    return accepted
  })
}

/** Nombre de parties à demander à la plateforme. */
async function importSize(user: User | null) {
  if (!user) return GUEST_REVIEW_GAMES
  const { firstReviewGames } = await entitlementsOf(user)

  return firstReviewGames
}

/** Enregistre les parties importées, sans toucher à celles déjà connues. */
async function saveGames(profile: ChessProfile, imported: ImportedGame[]) {
  if (!imported.length) return []

  await db
    .table('games')
    .multiInsert(
      imported.map((game) => ({
        chess_profile_id: profile.id,
        external_id: game.externalId,
        color: game.color,
        opponent_name: game.opponentName,
        result: game.result,
        time_class: game.timeClass,
        eco: game.eco,
        opening_name: game.openingName,
        moves: JSON.stringify(game.moves),
        platform_evals: game.platformEvals && JSON.stringify(game.platformEvals),
        played_at: game.playedAt,
        created_at: new Date(),
      }))
    )
    .knexQuery.onConflict(['chess_profile_id', 'external_id'])
    .ignore()

  return Game.query()
    .where('chess_profile_id', profile.id)
    .whereIn(
      'external_id',
      imported.map((game) => game.externalId)
    )
    .orderBy('played_at', 'desc')
}

/**
 * Première étape, dans le worker. Récupère les parties et crée une tâche pour chaque nouvelle.
 * Le compte a pu être créé pendant l'import donc l'analyse est relue avant de donner accès aux
 * parties.
 */
export async function importRun(run: AnalysisRun, background = false) {
  const profile = await ChessProfile.findOrFail(run.chessProfileId)
  const user = run.userId ? await User.findOrFail(run.userId) : null

  const imported = await platformClient(profile.platform).latestGames(
    profile.username,
    await importSize(user)
  )
  const games = await saveGames(profile, imported)
  await profile.merge({ lastSyncedAt: DateTime.now() }).save()

  await run.refresh()
  const owner = run.userId ? await User.findOrFail(run.userId) : null
  const ids = games.map((game) => game.id)
  const accepted = owner ? await grantGames(owner, ids) : ids

  if (!games.length) {
    await run.merge({ status: 'failed', errorCode: 'no_games' }).save()
    return
  }
  await run.merge({ status: 'analyzing', gameIds: accepted }).save()

  const pending = games.filter(
    (game) => accepted.includes(game.id) && game.analysisStatus === 'pending'
  )
  await analyzeGames(pending, background)
  await finalizeRun(run.id)
}

/** Crée une tâche d'analyse par partie. */
export async function analyzeGames(games: Game[], background = false) {
  if (!games.length) return

  await AnalyzeGame.dispatchMany(games.map((game) => ({ gameId: game.id }))).toQueue(
    background ? 'background' : 'interactive'
  )
}

/** Enregistre l'évaluation d'une partie et ses moments marquants, à la place des anciens. */
export async function saveAnalysis(game: Game, evaluation: GameEvaluation, engineVersion: string) {
  const { positions, game: evaluated } = evaluation
  const moments = detectMoments(evaluated)

  await db.transaction(async (trx) => {
    await GameMoment.query({ client: trx }).where('game_id', game.id).delete()
    await GameAnalysis.updateOrCreate(
      { gameId: game.id },
      {
        evaluations: { positions, moves: evaluated.moves },
        engineVersion,
        detectorVersion: DETECTOR_VERSION,
        errorCount: moments.filter((moment) => moment.kind === 'missed').length,
        analyzedAt: DateTime.now(),
      },
      { client: trx }
    )
    await GameMoment.createMany(
      moments.map((moment) => ({ ...moment, gameId: game.id })),
      { client: trx }
    )
    await game.useTransaction(trx).merge({ analysisStatus: 'done' }).save()
  })
}

/** Avancement d'une analyse. Parties terminées et total. */
export async function runProgress(run: AnalysisRun) {
  const total = run.gameIds.length
  const [row] = total
    ? await Game.query()
        .whereIn('id', run.gameIds)
        .whereNot('analysis_status', 'pending')
        .count('* as total')
    : []
  return { total, done: Number(row?.$extras.total ?? 0) }
}

/**
 * Dernière étape. Termine l'analyse une fois toutes ses parties faites.
 * Peut être appelée plusieurs fois. Une seule des tâches simultanées la termine.
 */
export async function finalizeRun(runId: string) {
  const run = await AnalysisRun.find(runId)
  if (!run || run.status !== 'analyzing') return

  const { total, done } = await runProgress(run)
  if (done < total) return

  const { gauges, games } = await gaugesOfGames(run.gameIds)
  const [closed] = await AnalysisRun.query()
    .where('id', run.id)
    .where('status', 'analyzing')
    .update({ status: 'done', main_adversary: mainAdversary(gauges, games) })
  if (!Number(closed)) return

  await run.refresh()
  if (run.userId) await refreshAdversaries(await User.findOrFail(run.userId), run.id)
}

/** Termine toutes les analyses qui attendaient cette partie. */
export async function finalizeRunsOf(gameId: string) {
  const runs = await AnalysisRun.query()
    .where('status', 'analyzing')
    .whereRaw('game_ids @> ?::jsonb', [JSON.stringify([gameId])])
  for (const run of runs) await finalizeRun(run.id)
}

/** Calcule les jauges sur les dernières parties d'une liste. */
export async function gaugesOfGames(gameIds: string[]): Promise<{ gauges: Gauges; games: number }> {
  const games = await Game.query()
    .whereIn('id', gameIds)
    .where('analysis_status', 'done')
    .orderBy('played_at', 'desc')
    .limit(GAUGE_WINDOW)
    .preload('moments', (query) => query.where('kind', 'missed').whereNotNull('adversary'))

  const gauges = computeGauges(
    games.map((game) =>
      game.moments.map((moment) => ({
        adversary: moment.adversary!,
        loss: moment.winBefore - moment.winAfter,
      }))
    )
  )

  return { gauges, games: games.length }
}

/**
 * Met à jour les jauges et les adversaires du joueur.
 * C'est le seul code qui change les jauges. Elles suivent les vraies parties, jamais les
 * exercices.
 * Avant le début du combat, le point de départ suit les parties.
 */
export async function refreshAdversaries(user: User, runId: string | null) {
  const latest = await gaugeGamesOf(user).limit(GAUGE_WINDOW).select('id')
  const { gauges, games } = await gaugesOfGames(latest.map((game) => game.id))
  if (!games) return

  const rows = new Map<Adversary, UserAdversary>()
  for (const row of await UserAdversary.query().where('user_id', user.id)) {
    rows.set(row.adversary, row)
  }

  for (const adversary of ADVERSARIES) {
    const count = gauges[adversary].count
    const row =
      rows.get(adversary) ??
      new UserAdversary().merge({
        userId: user.id,
        adversary,
        status: 'waiting',
        startCount: count,
      })
    const previous = row.status
    row.merge({
      currentCount: count,
      windowSize: games,
      status: nextStatus(row.status ?? 'waiting', count),
    })
    if (row.status === 'waiting') row.startCount = count
    if (previous === 'current' && row.status === 'defeated') {
      row.merge({ defeatedAt: DateTime.now(), victorySeenAt: null })
    }
    await row.save()
    rows.set(adversary, row)
    await GaugeSnapshot.create({ userId: user.id, adversary, count, windowSize: games, runId })
  }

  await chooseFirstAdversary(user, gauges, games, rows)
  await awardTrophies(user, [...rows.values()])
}

/**
 * Désigne l'adversaire à affronter quand il n'y en a pas.
 * Trompelo choisit le premier.
 * Après une victoire, seul un joueur Premium choisit le suivant, mais un adversaire vaincu qui
 * revient est à affronter de nouveau.
 */
async function chooseFirstAdversary(
  user: User,
  gauges: Gauges,
  games: number,
  rows: Map<Adversary, UserAdversary>
) {
  const all = [...rows.values()]
  if (all.some((row) => row.status === 'current')) return

  const fought = all.filter((row) => row.startedAt)
  const { chooseAdversary } = await entitlementsOf(user)
  const adversary = fought.length
    ? chooseAdversary
      ? undefined
      : fought.find((row) => row.status === 'waiting')?.adversary
    : (mainAdversary(gauges, games) ?? undefined)
  if (adversary) await faceAdversary(user, adversary)
}

/**
 * Fait d'un adversaire celui en cours.
 * Les autres gardent leur jauge.
 * Un combat inachevé reprend avec son point de départ.
 */
export async function faceAdversary(user: User, adversary: Adversary) {
  await db.transaction(async (trx) => {
    await User.query({ client: trx }).where('id', user.id).forUpdate().firstOrFail()
    await UserAdversary.query({ client: trx })
      .where('user_id', user.id)
      .where('status', 'current')
      .update({ status: 'waiting' })

    const row = await UserAdversary.query({ client: trx })
      .where('user_id', user.id)
      .where('adversary', adversary)
      .firstOrFail()
    const resumed = row.startedAt && !row.defeatedAt
    row.status = 'current'

    if (!resumed) {
      row.merge({
        startCount: row.currentCount,
        startedAt: DateTime.now(),
        defeatedAt: null,
        victorySeenAt: null,
      })
    }

    await row.save()
  })
}

/** Donne les trophées mérités, sans jamais les donner deux fois. */
async function awardTrophies(user: User, rows: UserAdversary[]) {
  const defeated = rows.filter((row) => row.defeatedAt).length
  const earned: Trophy[] = []

  if (defeated >= 1) earned.push('first_win')
  if (defeated >= 2) earned.push('fine_catch')
  if ((await parriedThreats(user)) >= PARRIED_THREATS_FOR_TROPHY) earned.push('good_eye')

  for (const trophy of earned) {
    await UserTrophy.firstOrCreate({ userId: user.id, trophy }, { earnedAt: DateTime.now() })
  }
}

/** Nombre de menaces parées par le joueur, dans ses vraies parties. */
export async function parriedThreats(user: User) {
  const [row] = await GameMoment.query()
    .where('kind', 'parried')
    .whereIn('game_id', gamesOf(user).whereNotNull('chess_profile_id').select('id'))
    .count('* as total')

  return Number(row.$extras.total)
}
