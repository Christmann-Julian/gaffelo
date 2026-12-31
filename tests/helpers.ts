import User from '#models/user'
import { DateTime } from 'luxon'
import type { Role } from '#models/user'
import type { Test } from '@japa/runner/core'

let sequence = 0

/**
 * Crée un joueur dont l'e-mail est confirmé, avec Premium ou un rôle si besoin.
 * Son mot de passe est « secret-password ».
 */
export async function createUser(options: { premium?: boolean; role?: Role } = {}) {
  const user = await User.create({
    email: `player${++sequence}@example.com`,
    password: 'secret-password',
    role: options.role,
    termsAcceptedAt: DateTime.now(),
    emailVerifiedAt: DateTime.now(),
  })
  if (options.premium) await user.related('subscription').create({ status: 'active' })
  return user.refresh()
}

/**
 * Remplace Internet par des réponses enregistrées de Lichess et Chess.com, rangées par adresse.
 * Un nombre donne le statut de la réponse, et toute autre adresse répond 404.
 * Le vrai « fetch » revient à la fin du test.
 */
export function fakePlatforms(test: Test, answers: Record<string, string | object | number>) {
  const original = globalThis.fetch
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = input instanceof Request ? input.url : String(input)
    const found = Object.entries(answers).find(([address]) => url.split('?')[0] === address)
    if (!found) return new Response('', { status: 404 })
    const [, body] = found
    if (typeof body === 'number') return new Response('', { status: body })
    return new Response(typeof body === 'string' ? body : JSON.stringify(body))
  }) as typeof fetch
  test.cleanup(() => {
    globalThis.fetch = original
  })
}
