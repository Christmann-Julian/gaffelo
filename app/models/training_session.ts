import { TrainingSessionSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import SessionExercise from '#models/session_exercise'
import type { Adversary } from '#services/detection/types'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class TrainingSession extends TrainingSessionSchema {
  declare adversary: Adversary
  declare status: 'active' | 'finished'

  @hasMany(() => SessionExercise, {
    foreignKey: 'sessionId',
    onQuery: (query) => query.orderBy('position'),
  })
  declare exercises: HasMany<typeof SessionExercise>
}
