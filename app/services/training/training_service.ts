import { Chess } from 'chess.js'
import { DateTime } from 'luxon'
import User from '#models/user'
import Puzzle from '#models/puzzle'
import GameMoment from '#models/game_moment'
import PuzzleAttempt from '#models/puzzle_attempt'
import db from '@adonisjs/lucid/services/db'
import UserAdversary from '#models/user_adversary'
import TrainingSession from '#models/training_session'
import type SessionExercise from '#models/session_exercise'
import type { ExerciseSolution } from '#models/session_exercise'
import { gamesOf } from '#services/user_games'
import { entitlementsOf } from '#services/entitlements'
import type { Adversary } from '#services/detection/types'
import { ADVERSARY_THEMES, pickPuzzles, playLine, ratingOf } from '#services/puzzles'
import { describeMove, type MoveIdea, parseUci, passTurn, tryMove } from '#services/chess/position'

/** Nombre d'exercices d'une séance. */
export const SESSION_LENGTH = 10
/** Nombre d'étapes du chemin vers un adversaire. */
export const PATH_STEPS = 5
/** Nombre de séances visé par semaine. */
export const WEEKLY_GOAL = 3

/** Les erreurs du joueur passent d'abord, mais laissent la place à quelques puzzles. */
const MAXIMUM_OWN_EXERCISES = 7
/** Nombre de puzzles ratés au match à mort repris dans une séance. */
const MAXIMUM_REPLAYED = 2

/** Le joueur a fait toutes ses séances du jour. */
export class DailyLimitReached extends Error {}
/** Le joueur n'a pas encore d'adversaire. */
export class NoAdversary extends Error {}

/** Date et heure actuelles, dans le fuseau horaire du joueur. */
export function localToday(user: User) {
  return DateTime.now().setZone(user.timezone)
}

/** Adversaire en cours, ou le dernier vaincu pour une séance d'entretien. */
export async function trainingAdversary(user: User) {
  const rows = await UserAdversary.query()
    .where('user_id', user.id)
    .whereNotNull('started_at')
    .orderBy('defeated_at', 'desc')
  return rows.find((row) => row.status === 'current') ?? rows.find((row) => row.defeatedAt) ?? null
}

/** Séance commencée et pas encore terminée. */
export function activeSession(user: User) {
  return TrainingSession.query().where('user_id', user.id).where('status', 'active').first()
}

/** Nombre de séances commencées aujourd'hui. */
export async function sessionsToday(user: User) {
  const [row] = await TrainingSession.query()
    .where('user_id', user.id)
    .where('local_date', localToday(user).toISODate()!)
    .count('* as total')
  return Number(row.$extras.total)
}

/** Séances terminées cette semaine. */
export async function sessionsThisWeek(user: User) {
  return TrainingSession.query()
    .where('user_id', user.id)
    .where('status', 'finished')
    .where('local_date', '>=', localToday(user).startOf('week').toISODate()!)
    .orderBy('finished_at')
}

/**
 * Étape atteinte sur le chemin. Séances terminées depuis le début du combat.
 * Le chemin a cinq étapes, puis recommence.
 */
export async function pathStep(user: User, row: UserAdversary) {
  const [count] = await TrainingSession.query()
    .where('user_id', user.id)
    .where('adversary', row.adversary)
    .where('status', 'finished')
    .where('finished_at', '>=', (row.startedAt ?? row.createdAt).toJSDate())
    .count('* as total')
  return Number(count.$extras.total) % PATH_STEPS
}

type NewExercise = Pick<SessionExercise, 'type' | 'fen' | 'lastMove' | 'solution'> & {
  gameMomentId?: number
  puzzleId?: number
}

/**
 * Transforme une erreur du joueur en exercices.
 * Contre L'Ombre, il y en a deux. D'abords trouver la menace, puis la parer.
 */
function momentExercises(moment: GameMoment): NewExercise[] {
  const solution: ExerciseSolution = {
    accepted: moment.goodMoves.length ? moment.goodMoves : [moment.bestMove],
    line: [moment.bestMove],
    threat: moment.adversary === 'shadow' ? moment.refutation : null,
    played: moment.playedMove,
    refutation: moment.refutation,
  }
  const base = { gameMomentId: moment.id, fen: moment.fen, lastMove: moment.lastMove }

  if (
    moment.adversary === 'shadow' &&
    moment.refutation &&
    threatOf(moment.fen, moment.refutation)
  ) {
    const target = { ...solution, accepted: [parseUci(moment.refutation).to] }
    return [
      { ...base, type: 'target', solution: target },
      { ...base, type: 'parry', solution },
    ]
  }

  return [{ ...base, type: 'best', solution }]
}

/** Transforme un puzzle en exercice. */
function puzzleExercise(puzzle: Puzzle): NewExercise {
  return {
    puzzleId: puzzle.id,
    type: 'best',
    fen: puzzle.fen,
    lastMove: puzzle.lastMove,
    solution: {
      accepted: [puzzle.moves[0]],
      line: puzzle.moves,
      threat: null,
      played: null,
      refutation: null,
    },
  }
}

/**
 * Compose une séance avec les nouvelles erreurs du joueur, puis celles déjà travaillées, les puzzles
 * ratés et enfin des puzzles sur le même thème.
 */
async function buildExercises(user: User, adversary: Adversary): Promise<NewExercise[]> {
  const seen = await db
    .from('session_exercises')
    .join('training_sessions', 'training_sessions.id', 'session_exercises.session_id')
    .where('training_sessions.user_id', user.id)
    .select('game_moment_id', 'puzzle_id')
  const seenMoments = new Set(seen.map((row) => row.game_moment_id))
  const seenPuzzles = new Set<number>(seen.map((row) => row.puzzle_id).filter(Boolean))

  const moments = await GameMoment.query()
    .where('adversary', adversary)
    .where('kind', 'missed')
    .whereIn('game_id', gamesOf(user).select('id'))
    .orderBy('id', 'desc')
  moments.sort((a, b) => Number(seenMoments.has(a.id)) - Number(seenMoments.has(b.id)))

  const exercises: NewExercise[] = []
  for (const moment of moments) {
    const next = momentExercises(moment)
    if (exercises.length + next.length > MAXIMUM_OWN_EXERCISES) break
    exercises.push(...next)
  }

  const missed = await PuzzleAttempt.query()
    .where('user_id', user.id)
    .where('replay_later', true)
    .orderBy('id', 'desc')
    .limit(MAXIMUM_REPLAYED)
  const replayed = await Puzzle.findMany(missed.map((attempt) => attempt.puzzleId))

  exercises.push(...replayed.map(puzzleExercise))

  await PuzzleAttempt.query()
    .whereIn(
      'id',
      missed.map((attempt) => attempt.id)
    )
    .update({ replay_later: false })

  const rating = await ratingOf(user)
  const exclude = [...seenPuzzles, ...replayed.map((puzzle) => puzzle.id)]
  const themed = await pickPuzzles({
    rating,
    count: SESSION_LENGTH - exercises.length,
    themes: ADVERSARY_THEMES[adversary],
    exclude,
  })
  exercises.push(...themed.map(puzzleExercise))

  return exercises.slice(0, SESSION_LENGTH)
}

/**
 * Reprend la séance en cours, ou en prépare une nouvelle dans la limite du jour.
 * Le verrou fait respecter cette limite, même avec deux clics simultanés.
 */
export async function startSession(user: User) {
  const active = await activeSession(user)
  if (active) return active

  const opponent = await trainingAdversary(user)
  if (!opponent) throw new NoAdversary()
  const step = await pathStep(user, opponent)
  const exercises = await buildExercises(user, opponent.adversary)

  return db.transaction(async (trx) => {
    await User.query({ client: trx }).where('id', user.id).forUpdate().firstOrFail()
    const started = await TrainingSession.query({ client: trx })
      .where('user_id', user.id)
      .where('status', 'active')
      .first()
    if (started) return started

    const { dailySessions } = await entitlementsOf(user)
    const [row] = await TrainingSession.query({ client: trx })
      .where('user_id', user.id)
      .where('local_date', localToday(user).toISODate()!)
      .count('* as total')
    if (dailySessions !== null && Number(row.$extras.total) >= dailySessions) {
      throw new DailyLimitReached()
    }

    const session = await TrainingSession.create(
      {
        userId: user.id,
        adversary: opponent.adversary,
        step: step + 1,
        localDate: localToday(user),
        status: 'active',
      },
      { client: trx }
    )
    await session
      .related('exercises')
      .createMany(exercises.map((exercise, index) => ({ ...exercise, position: index + 1 })))
    return session
  })
}

/** Ce que ferait la menace si le joueur passait son tour. */
export function threatOf(fen: string, threat: string): MoveIdea | null {
  const passed = passTurn(fen)
  return passed ? describeMove(passed, threat) : null
}

/** Réponse de l'adversaire à un mauvais coup, quand on la connaît. */
function consequence(exercise: SessionExercise, move: string): MoveIdea | null {
  const { played, refutation, threat } = exercise.solution
  const chess = new Chess(exercise.fen)

  if (!tryMove(chess, move)) return null

  const answer = move === played ? refutation : threat

  return answer ? describeMove(chess.fen(), answer) : null
}

export interface Answer {
  correct: boolean
  done: boolean
  reply: string | null
  idea: MoveIdea | null
  sameAsGame: boolean
}

/** Vérifie la réponse à un exercice et enregistre l'essai. */
export async function answerExercise(exercise: SessionExercise, answer: string): Promise<Answer> {
  const { solution, type } = exercise
  let result: Answer

  if (type === 'target') {
    const correct = solution.accepted.includes(answer)
    const idea = correct ? threatOf(exercise.fen, solution.threat!) : null
    result = { correct, done: correct, reply: null, idea, sameAsGame: false }
  } else if (exercise.step === 0 && solution.accepted.includes(answer) && !exercise.puzzleId) {
    result = {
      correct: true,
      done: true,
      reply: null,
      idea: describeMove(exercise.fen, answer),
      sameAsGame: false,
    }
  } else {
    const line = playLine(exercise.fen, solution.line, exercise.step, answer)
    const goesOn = line.correct && !line.done

    if (goesOn) exercise.step = line.nextStep

    result = {
      correct: line.correct,
      done: line.correct && line.done,
      reply: goesOn ? line.reply : null,
      idea: line.correct ? null : consequence(exercise, answer),
      sameAsGame: !line.correct && answer === solution.played,
    }
  }

  if (!result.correct) exercise.attempts++
  if (result.done) solve(exercise)

  await exercise.save()

  return result
}

/**
 * Marque un exercice comme résolu.
 * Il ne compte comme réussi du premier coup que sans erreur, sans indice et sans solution.
 */
function solve(exercise: SessionExercise) {
  if (exercise.solvedAt) return
  exercise.solvedAt = DateTime.now()
  exercise.firstTry = !exercise.attempts && !exercise.hintUsed && !exercise.solutionSeen
}

/** Montre la solution. L'exercice est résolu, mais pas du premier coup. */
export async function revealSolution(exercise: SessionExercise) {
  exercise.solutionSeen = true
  solve(exercise)
  await exercise.save()
}

/** Termine la séance une fois tous ses exercices résolus. */
export async function finishSession(session: TrainingSession) {
  const exercises = await session.related('exercises').query()
  if (session.status === 'finished' || exercises.some((exercise) => !exercise.solvedAt)) return
  await session
    .merge({
      status: 'finished',
      finishedAt: DateTime.now(),
      firstTryCount: exercises.filter((exercise) => exercise.firstTry).length,
    })
    .save()
}
