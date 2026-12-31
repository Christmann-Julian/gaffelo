import env from '#start/env'
import Game from '#models/game'
import { Job } from '@adonisjs/queue'
import logger from '@adonisjs/core/services/logger'
import type { JobOptions } from '@adonisjs/queue/types'
import { Stockfish } from '#services/engine/stockfish'
import { evaluateGame } from '#services/engine/evaluate_game'
import { finalizeRunsOf, saveAnalysis } from '#services/analysis_service'

interface Payload {
  gameId: string
}

const MAXIMUM_TIME = 3 * 60_000

/**
 * Analyse une partie avec Stockfish. Evalue chaque position puis repère les erreurs.
 *
 * @queue interactive, ou background pour une synchronisation automatique
 * @trigger L'import des parties, ou une partie collée en PGN
 */
export default class AnalyzeGame extends Job<Payload> {
  static options: JobOptions = { queue: 'interactive', maxRetries: 1, timeout: '4m' }

  /**
   * Analyse la partie si ce n'est pas déjà fait puis termine les analyses qui l'attendaient. Le
   * moteur est arrêté au bout de 3 minutes et la tâche retentée une fois.
   */
  async execute() {
    const game = await Game.find(this.payload.gameId)
    if (!game) return
    if (game.analysisStatus === 'pending') await this.analyze(game)
    await finalizeRunsOf(game.id)
  }

  private async analyze(game: Game) {
    const engine = new Stockfish(env.get('STOCKFISH_PATH'))
    const timer = setTimeout(() => engine.kill(), MAXIMUM_TIME)
    try {
      await engine.start()
      const evaluation = await evaluateGame(engine, game, env.get('ENGINE_NODES'))
      await saveAnalysis(game, evaluation, engine.version)
    } finally {
      clearTimeout(timer)
      engine.stop()
    }
  }

  /**
   * Marque la partie comme illisible et l'ignore. Elle ne doit pas bloquer les autres.
   */
  async failed(error: Error) {
    logger.error({ err: error, gameId: this.payload.gameId }, 'Analysis failed')
    await Game.query().where('id', this.payload.gameId).update({ analysis_status: 'failed' })
    await finalizeRunsOf(this.payload.gameId)
  }
}
