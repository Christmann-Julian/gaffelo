import type Game from '#models/game'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class GameTransformer extends BaseTransformer<Game> {
  toObject() {
    const game = this.resource
    return {
      id: game.id,
      opponentName: game.opponentName,
      color: game.color,
      result: game.result,
      openingName: game.openingName,
      playedAt: game.playedAt.toISO()!,
      status: game.analysisStatus,
      errorCount: Number(game.$extras.error_count ?? 0),
      isPasted: game.chessProfileId === null,
    }
  }
}
