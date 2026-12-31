import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/**
 * Juge à nouveau les parties analysées avec d'anciennes règles de détection.
 * À lancer après avoir augmenté « DETECTOR_VERSION ».
 * Part des évaluations enregistrées, sans relancer Stockfish.
 *
 * @command docker compose exec app node ace games:detect
 */
export default class GamesDetect extends BaseCommand {
  static commandName = 'games:detect'
  static description = 'Judge the games again with the current detection rules'
  static options: CommandOptions = { startApp: true }

  /** Refait le jugement de chaque partie concernée, puis met à jour les adversaires de tous les joueurs. */
  async run() {
    const { default: Game } = await import('#models/game')
    const { default: User } = await import('#models/user')
    const { refreshAdversaries, saveAnalysis } = await import('#services/analysis_service')
    const { DETECTOR_VERSION } = await import('#services/detection/index')

    const games = await Game.query()
      .whereHas('analysis', (query) => query.where('detector_version', '<', DETECTOR_VERSION))
      .preload('analysis')
    for (const game of games) {
      const { positions, moves } = game.analysis.evaluations
      const color = game.color === 'white' ? 'w' : 'b'
      await saveAnalysis(
        game,
        { positions, game: { color, result: game.result, moves } },
        game.analysis.engineVersion
      )
    }

    const users = await User.query().whereHas('chessProfiles', (query) => query)
    for (const user of users) await refreshAdversaries(user, null)
    this.logger.success(`${games.length} games, ${users.length} players`)
  }
}
