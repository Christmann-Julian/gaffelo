import Puzzle from '#models/puzzle'
import { answerValidator } from '#validators/chess'
import type { HttpContext } from '@adonisjs/core/http'
import { positionAt } from '#services/puzzles'
import { describeMove, toSan } from '#services/chess/position'
import PuzzleTransformer from '#transformers/puzzle_transformer'
import { activeRun, playSurvival, startSurvival, survivalRecord } from '#services/survival'

/**
 * Le match à mort. Des puzzles de plus en plus durs, jusqu'à la première erreur.
 */
export default class SurvivalController {
  /**
   * Lance un match à mort.
   *
   * @route POST /puzzles/match-a-mort
   */
  async store({ auth, response }: HttpContext) {
    await startSurvival(auth.getUserOrFail())
    return response.redirect().toRoute('survival.show')
  }

  /**
   * Affiche le puzzle en cours, là où le joueur s'était arrêté, avec le score et le record.
   *
   * @route GET /puzzles/match-a-mort
   */
  async show({ auth, inertia, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const run = await activeRun(user)

    if (!run?.currentPuzzleId) return response.redirect().toRoute('puzzles.index')
    const puzzle = await Puzzle.findOrFail(run.currentPuzzleId)

    return inertia.render('puzzles/survival', {
      puzzle: PuzzleTransformer.transform(puzzle),
      fen: positionAt(puzzle.fen, puzzle.moves, run.currentStep),
      lastMove: run.currentStep ? puzzle.moves[run.currentStep - 1] : puzzle.lastMove,
      score: run.score,
      record: await survivalRecord(user),
    })
  }

  /**
   * Vérifie un coup (JSON). Renvoie la réplique suivante ou la solution après une erreur.
   *
   * @route POST /puzzles/match-a-mort/reponse
   */
  async answer({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { answer } = await request.validateUsing(answerValidator)
    const run = await activeRun(user)

    if (!run?.currentPuzzleId) return response.conflict()

    const { result, puzzle, step } = await playSurvival(run, answer)
    const fen = positionAt(puzzle.fen, puzzle.moves, step)

    return {
      correct: result.correct,
      reply: result.correct && !result.done ? result.reply : null,
      score: run.score,
      record: await survivalRecord(user),
      failure: result.correct
        ? null
        : {
            played: toSan(fen, answer),
            solution: puzzle.moves[step],
            idea: describeMove(fen, puzzle.moves[step]),
          },
    }
  }
}
