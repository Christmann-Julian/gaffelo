import AnalysisRun from '#models/analysis_run'
import { matchesToken } from '#services/tokens'
import type { HttpContext } from '@adonisjs/core/http'

/** Nom du cookie qui donne accès à l'analyse d'un visiteur. */
export const RUN_COOKIE = 'analysis'

/**
 * Analyse du visiteur.
 * Elle appartient au porteur du cookie.
 */
export async function guestRun(ctx: HttpContext) {
  const cookie = ctx.request.encryptedCookie(RUN_COOKIE) as { id: string; token: string } | null
  if (!cookie?.id) return null
  const run = await AnalysisRun.find(cookie.id)

  return run && matchesToken(cookie.token, run.guestTokenHash) ? run : null
}

/** Analyse demandée par le joueur ou le visiteur, dont il n'a pas encore ouvert le résultat. */
export async function unseenRun(ctx: HttpContext) {
  if (!ctx.auth.user) {
    const run = await guestRun(ctx)
    return run?.resultUnseen ? run : null
  }

  return AnalysisRun.query()
    .where('user_id', ctx.auth.user.id)
    .where('result_unseen', true)
    .orderBy('created_at', 'desc')
    .first()
}

/** Dit si une analyse est finie, réussie ou non. */
export function isOver(run: AnalysisRun) {
  return run.status === 'done' || run.status === 'failed'
}
