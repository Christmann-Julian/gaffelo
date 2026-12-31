import { positionAt } from '#services/puzzles'
import { BaseTransformer } from '@adonisjs/core/transformers'
import type SessionExercise from '#models/session_exercise'

export default class ExerciseTransformer extends BaseTransformer<SessionExercise> {
  toObject() {
    const exercise = this.resource
    const { line } = exercise.solution
    return {
      position: exercise.position,
      type: exercise.type,
      fen: positionAt(exercise.fen, line, exercise.step),
      lastMove: exercise.step ? line[exercise.step - 1] : exercise.lastMove,
      fromGame: exercise.gameMomentId !== null,
      solved: !!exercise.solvedAt,
    }
  }
}
