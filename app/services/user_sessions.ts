import type User from '#models/user'
import app from '@adonisjs/core/services/app'
import { SessionCollection } from '@adonisjs/session'

/** Déconnecte le joueur de tous ses appareils, sauf de la session indiquée. */
export async function closeSessions(user: User, exceptId?: string) {
  const collection = await app.container.make(SessionCollection)

  if (!collection.supportsTagging()) return

  for (const { id } of await collection.tagged(String(user.id))) {
    if (id !== exceptId) await collection.destroy(id)
  }
}
