import { GameSchema } from '#database/schema'
import GameMoment from '#models/game_moment'
import GameAnalysis from '#models/game_analysis'
import { column, hasMany, hasOne } from '@adonisjs/lucid/orm'
import type { Evaluation } from '#services/chess/position'
import type { HasMany, HasOne } from '@adonisjs/lucid/types/relations'

export default class Game extends GameSchema {
  declare color: 'white' | 'black'
  declare result: 'win' | 'loss' | 'draw'
  declare analysisStatus: 'pending' | 'done' | 'failed'

  @column({ prepare: (value) => (value === null ? null : JSON.stringify(value)) })
  declare moves: string[]

  @column({ prepare: (value) => (value === null ? null : JSON.stringify(value)) })
  declare platformEvals: Pick<Evaluation, 'cp' | 'mate'>[] | null

  @hasOne(() => GameAnalysis)
  declare analysis: HasOne<typeof GameAnalysis>

  @hasMany(() => GameMoment)
  declare moments: HasMany<typeof GameMoment>
}
