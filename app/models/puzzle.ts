import { PuzzleSchema } from '#database/schema'
import { column } from '@adonisjs/lucid/orm'

export default class Puzzle extends PuzzleSchema {
  @column({ prepare: (value) => (value === null ? null : JSON.stringify(value)) })
  declare moves: string[]

  declare themes: string[]
}
