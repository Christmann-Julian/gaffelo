import Puzzle from '#models/puzzle'
import PuzzleAttempt from '#models/puzzle_attempt'
import UserAdversary from '#models/user_adversary'
import type { HttpContext } from '@adonisjs/core/http'
import PuzzleTransformer from '#transformers/puzzle_transformer'
import { survivalRecord } from '#services/survival'
import { describeMove } from '#services/chess/position'
import { answerValidator, puzzleFilterValidator } from '#validators/chess'
import {
  ADVERSARY_THEMES,
  levelRating,
  pickPuzzles,
  playLine,
  positionAt,
  ratingOf,
} from '#services/puzzles'

const SERIES_LENGTH = 5

/**
 * Les puzzles libres, ouverts aux visiteurs.
 */
export default class PuzzlesController {
  private async suggestion({ auth }: HttpContext) {
    if (!auth.user) return null
    return UserAdversary.query()
      .where('user_id', auth.user.id)
      .whereNot('status', 'current')
      .where('current_count', '>', 0)
      .orderBy('current_count', 'desc')
      .first()
  }

  /**
   * Affiche la page des puzzles. Un premier puzzle, les thèmes et le record du match à mort.
   *
   * @route GET /puzzles
   */
  async index(ctx: HttpContext) {
    const { auth, inertia } = ctx
    const suggestion = await this.suggestion(ctx)
    const [preview] = await pickPuzzles({
      rating: await ratingOf(auth.user ?? null),
      count: 1,
      themes: suggestion ? ADVERSARY_THEMES[suggestion.adversary] : ['fork'],
    })

    return inertia.render('puzzles/index', {
      preview: preview ? PuzzleTransformer.transform(preview) : null,
      suggestion: suggestion && {
        adversary: suggestion.adversary,
        count: suggestion.currentCount,
        total: suggestion.windowSize,
      },
      record: auth.user ? await survivalRecord(auth.user) : null,
    })
  }

  /**
   * Lance une série de 5 puzzles, par thème et niveau ou sur le point faible du joueur.
   *
   * @route GET /puzzles/serie
   */
  async play(ctx: HttpContext) {
    const { auth, request, inertia } = ctx
    const { theme, level = 'medium' } = await puzzleFilterValidator.validate(request.qs())
    const suggestion = theme ? null : await this.suggestion(ctx)
    const puzzles = await pickPuzzles({
      rating: levelRating(await ratingOf(auth.user ?? null), level),
      count: SERIES_LENGTH,
      themes: theme
        ? [theme]
        : suggestion
          ? ADVERSARY_THEMES[suggestion.adversary]
          : auth.user
            ? undefined
            : ['fork'],
    })

    return inertia.render('puzzles/play', {
      puzzles: PuzzleTransformer.transform(puzzles),
      theme: theme ?? null,
    })
  }

  /**
   * Vérifie un coup (JSON). Le premier essai d'un joueur sur un puzzle est enregistré.
   *
   * @route POST /puzzles/:id/reponse
   */
  async answer({ params, request, auth }: HttpContext) {
    const { answer, step = 0 } = await request.validateUsing(answerValidator)
    const puzzle = await Puzzle.findOrFail(params.id)
    const result = playLine(puzzle.fen, puzzle.moves, step, answer)
    const over = !result.correct || result.done

    if (auth.user && over && request.input('first')) {
      await PuzzleAttempt.create({
        userId: auth.user.id,
        puzzleId: puzzle.id,
        context: 'free',
        success: result.correct,
      })
    }

    return {
      correct: result.correct,
      done: result.correct && result.done,
      reply: result.correct && !result.done ? result.reply : null,
      idea: result.correct
        ? describeMove(positionAt(puzzle.fen, puzzle.moves, step), answer)
        : null,
    }
  }

  /**
   * Donne le coup à jouer et son explication (JSON).
   *
   * @route POST /puzzles/:id/solution
   */
  async solution({ params, request }: HttpContext) {
    const puzzle = await Puzzle.findOrFail(params.id)
    const step = Math.min(Math.max(0, Number(request.input('step')) || 0), puzzle.moves.length - 1)
    const move = puzzle.moves[step - (step % 2)]

    return { move, idea: describeMove(positionAt(puzzle.fen, puzzle.moves, step), move) }
  }
}
