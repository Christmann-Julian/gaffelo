import env from '#start/env'
import { PlatformUnavailable } from './types.js'

/** Durée de la pause demandée par les plateformes, en millisecondes. */
const RATE_LIMIT_PAUSE = 60_000

/**
 * Requêtes vers une plateforme, l'une après l'autre.
 * Après une réponse 429, tout s'arrête pendant une minute, comme le demandent les deux plateformes.
 */
export class PlatformHttp {
  #queue: Promise<unknown> = Promise.resolve()
  #pausedUntil = 0

  /**
   * Met une requête dans la file.
   * Renvoie null si l'adresse n'existe pas.
   */
  get(url: string, options: { accept?: string; timeout: number }): Promise<Response | null> {
    const request = this.#queue.then(() => this.#fetch(url, options))
    this.#queue = request.catch(() => {})
    return request
  }

  /**
   * Envoie la requête.
   * Lève PlatformUnavailable si la plateforme ne répond pas ou refuse.
   */
  async #fetch(url: string, options: { accept?: string; timeout: number }) {
    if (Date.now() < this.#pausedUntil) throw new PlatformUnavailable('Rate limited')

    const contact = env.get('PLATFORM_CONTACT')
    let response: Response

    try {
      response = await fetch(url, {
        headers: {
          'accept': options.accept ?? 'application/json',
          'user-agent': contact ? `Gaffelo (${contact})` : 'Gaffelo',
        },
        signal: AbortSignal.timeout(options.timeout),
      })
    } catch (error) {
      throw new PlatformUnavailable('No response', { cause: error })
    }

    if (response.status === 404 || response.status === 410) return null
    if (response.status === 429) this.#pausedUntil = Date.now() + RATE_LIMIT_PAUSE
    if (!response.ok) throw new PlatformUnavailable(`Status ${response.status}`)

    return response
  }
}
