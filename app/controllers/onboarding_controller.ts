import type { HttpContext } from '@adonisjs/core/http'

/**
 * Les premiers pas d'un nouveau joueur.
 */
export default class OnboardingController {
  /**
   * Affiche le formulaire qui relie un compte Lichess ou Chess.com.
   *
   * @route GET /relier-mes-parties
   */
  async link({ inertia }: HttpContext) {
    return inertia.render('onboarding/link_games', {})
  }
}
