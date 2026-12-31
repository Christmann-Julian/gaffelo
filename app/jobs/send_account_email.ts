import User from '#models/user'
import { Job } from '@adonisjs/queue'
import { createToken } from '#services/accounts'
import { sendMessage } from '#services/messages'
import type { JobOptions } from '@adonisjs/queue/types'

interface Payload {
  userId: number
  kind: 'verify_email' | 'reset_password' | 'already_registered'
}

/**
 * Envoie un e-mail de compte. Confirmation de l'adresse, nouveau mot de passe ou adresse déjà
 * inscrite.
 *
 * @queue mail
 * @trigger L'inscription, un changement d'adresse ou un mot de passe oublié
 */
export default class SendAccountEmail extends Job<Payload> {
  static options: JobOptions = { queue: 'mail', maxRetries: 5 }

  /**
   * Crée le lien et envoie l'e-mail. Le jeton est créé ici. Il ne passe jamais en clair dans la
   * file.
   */
  async execute() {
    const user = await User.find(this.payload.userId)
    if (!user) return

    const { kind } = this.payload
    if (kind === 'already_registered') return sendMessage(user, kind, '/connexion')

    const token = await createToken(user, kind)
    const page = kind === 'verify_email' ? 'verifier-email' : 'nouveau-mot-de-passe'
    await sendMessage(user, kind, `/${page}/${token}`)
  }
}
