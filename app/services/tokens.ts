import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

/** Crée un jeton impossible à deviner. */
export function randomToken() {
  return randomBytes(32).toString('base64url')
}

/** Empreinte d'un jeton. C'est elle qu'on garde en base, jamais le jeton. */
export function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

/** Compare un jeton à une empreinte, en un temps constant pour ne rien révéler. */
export function matchesToken(token: string | null | undefined, hash: string | null) {
  if (!token || !hash) return false
  return timingSafeEqual(Buffer.from(hashToken(token)), Buffer.from(hash))
}
