import type Puzzle from '#models/puzzle'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class PuzzleTransformer extends BaseTransformer<Puzzle> {
  toObject() {
    const { id, fen, lastMove, themes, rating, moves } = this.resource
    const mate = themes.find((theme) => /^mateIn\d$/.test(theme))
    return { id, fen, lastMove, rating, mateIn: mate ? Math.ceil(moves.length / 2) : null }
  }
}
