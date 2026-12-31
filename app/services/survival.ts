import { DateTime } from 'luxon'
import Puzzle from '#models/puzzle'
import type User from '#models/user'
import SurvivalRun from '#models/survival_run'
import PuzzleAttempt from '#models/puzzle_attempt'
import { pickPuzzles, playLine } from '#services/puzzles'

/** Classement du prochain puzzle : la difficulté monte à chaque puzzle réussi. */
function ratingFor(score: number) {
  return Math.min(700 + score * 60, 2600)
}

/** Choisit le puzzle suivant, jamais déjà vu dans ce match. */
async function nextPuzzle(run: SurvivalRun) {
  const done = await PuzzleAttempt.query()
    .where('user_id', run.userId)
    .where('context', 'survival')
    .where('created_at', '>=', run.createdAt.toJSDate())

  const [puzzle] = await pickPuzzles({
    rating: ratingFor(run.score),
    count: 1,
    exclude: done.map((attempt) => attempt.puzzleId),
  })

  return puzzle
}

/** Match à mort en cours du joueur. */
export function activeRun(user: User) {
  return SurvivalRun.query().where('user_id', user.id).whereNull('ended_at').first()
}

/**
 * Lance un match à mort, ou reprend celui en cours.
 * Le serveur retient le puzzle en cours. Recharger la page n'en donne pas un autre.
 */
export async function startSurvival(user: User) {
  const active = await activeRun(user)

  if (active?.currentPuzzleId) return active

  const run = active ?? (await SurvivalRun.create({ userId: user.id }))
  await run.refresh()
  const puzzle = await nextPuzzle(run)

  return run.merge({ currentPuzzleId: puzzle.id, currentStep: 0 }).save()
}

/** Meilleur score du joueur. */
export async function survivalRecord(user: User) {
  const best = await SurvivalRun.query().where('user_id', user.id).max('score as best').first()
  return Number(best?.$extras.best ?? 0)
}

/**
 * Joue un coup. La suite continue, un nouveau puzzle arrive ou le match se termine.
 * Un puzzle raté reviendra dans une séance.
 */
export async function playSurvival(run: SurvivalRun, move: string) {
  const puzzle = await Puzzle.findOrFail(run.currentPuzzleId)
  const step = run.currentStep
  const result = playLine(puzzle.fen, puzzle.moves, step, move)

  if (result.correct && !result.done) {
    await run.merge({ currentStep: result.nextStep }).save()
    return { result, puzzle, step }
  }

  await PuzzleAttempt.create({
    userId: run.userId,
    puzzleId: puzzle.id,
    context: 'survival',
    success: result.correct,
    replayLater: !result.correct,
  })

  if (result.correct) {
    run.score++
    const next = await nextPuzzle(run)
    await run.merge({ currentPuzzleId: next.id, currentStep: 0 }).save()
  } else {
    await run.merge({ endedAt: DateTime.now(), failedPuzzleId: puzzle.id }).save()
  }

  return { result, puzzle, step }
}
