import { DateTime } from 'luxon'
import User from '#models/user'
import AuthToken from '#models/auth_token'
import { hashToken, randomToken } from '#services/tokens'

/** Durée de vie de chaque type de lien. */
const VALIDITY = {
  verify_email: { days: 7 },
  reset_password: { hours: 1 },
} as const

type TokenType = keyof typeof VALIDITY

/**
 * Crée un jeton à usage unique.
 * Les anciens jetons du même type ne marchent plus.
 */
export async function createToken(user: User, type: TokenType) {
  const token = randomToken()
  await AuthToken.query().where('user_id', user.id).where('type', type).delete()
  await AuthToken.create({
    userId: user.id,
    type,
    tokenHash: hashToken(token),
    expiresAt: DateTime.now().plus(VALIDITY[type]),
  })
  return token
}

/** Jetons encore utilisables. Bon type, ni expirés ni déjà utilisés. */
function validToken(token: string, type: TokenType) {
  return AuthToken.query()
    .where('token_hash', hashToken(token))
    .where('type', type)
    .whereNull('used_at')
    .where('expires_at', '>', new Date())
}

/** Dit si un jeton est encore valable, sans l'utiliser. */
export async function isTokenValid(token: string, type: TokenType) {
  return !!(await validToken(token, type).first())
}

/**
 * Utilise un jeton, une seule fois.
 * Renvoie null s'il est inconnu, expiré ou déjà utilisé.
 */
export async function consumeToken(token: string, type: TokenType) {
  const [used] = await validToken(token, type)
    .update({ used_at: new Date() })
    .returning(['user_id'])
  return used ? User.find(used.user_id) : null
}
