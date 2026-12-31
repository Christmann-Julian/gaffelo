import { Job } from '@adonisjs/queue'
import AnalysisRun from '#models/analysis_run'
import logger from '@adonisjs/core/services/logger'
import type { JobOptions } from '@adonisjs/queue/types'
import { importRun } from '#services/analysis_service'

interface Payload {
  runId: string
}

/**
 * Récupère les dernières parties d'un joueur sur Lichess ou Chess.com, puis lance leur analyse.
 *
 * @queue interactive, ou background pour une synchronisation automatique
 * @trigger Une analyse demandée par un joueur ou un visiteur, ou SyncPremiumPlayers
 */
export default class ImportGames extends Job<Payload> {
  static options: JobOptions = { queue: 'interactive', maxRetries: 2, timeout: '5m' }

  /**
   * Importe les parties, sauf si l'import est déjà fait.
   */
  async execute() {
    const run = await AnalysisRun.find(this.payload.runId)
    if (run?.status === 'importing') await importRun(run, this.context.queue === 'background')
  }

  /**
   * Marque l'analyse comme échouée. La plateforme ne répond pas.
   */
  async failed(error: Error) {
    logger.error({ err: error, runId: this.payload.runId }, 'Import failed')
    await AnalysisRun.query()
      .where('id', this.payload.runId)
      .update({ status: 'failed', error_code: 'platform_unavailable' })
  }
}
