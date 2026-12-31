import { SessionExerciseSchema } from '#database/schema'
import GameMoment from '#models/game_moment'
import { belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export interface ExerciseSolution {
  /** Accepted answers to the first question: moves, or squares for a 'target' exercise */
  accepted: string[]
  /** Best line. The player plays the even moves, the site answers with the odd ones. */
  line: string[]
  /** Move of the opponent behind the threat */
  threat: string | null
  /** Move that was played in the real game, and what it allowed */
  played: string | null
  refutation: string | null
}

export default class SessionExercise extends SessionExerciseSchema {
  declare type: 'target' | 'parry' | 'best'

  @column({ prepare: (value) => (value === null ? null : JSON.stringify(value)) })
  declare solution: ExerciseSolution

  @belongsTo(() => GameMoment)
  declare gameMoment: BelongsTo<typeof GameMoment>
}
