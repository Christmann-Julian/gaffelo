import { GameMomentSchema } from '#database/schema'
import Game from '#models/game'
import { belongsTo, column } from '@adonisjs/lucid/orm'
import type { Adversary } from '#services/detection/types'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class GameMoment extends GameMomentSchema {
  declare kind: 'missed' | 'parried'
  declare adversary: Adversary | null

  @column({ prepare: (value) => (value === null ? null : JSON.stringify(value)) })
  declare goodMoves: string[]

  @belongsTo(() => Game)
  declare game: BelongsTo<typeof Game>
}
