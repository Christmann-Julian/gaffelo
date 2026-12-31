import type { Evaluation } from '#services/chess/position'

export type Platform = 'lichess' | 'chess_com'

export interface PlatformPlayer {
  username: string
  rating: number | null
}

/**
 * Partie importée, sous la même forme pour toutes les plateformes.
 * Le reste du code ne sait pas d'où elle vient.
 */
export interface ImportedGame {
  externalId: string
  color: 'white' | 'black'
  opponentName: string
  result: 'win' | 'loss' | 'draw'
  timeClass: string
  eco: string | null
  openingName: string | null
  moves: string[]
  platformEvals: Pick<Evaluation, 'cp' | 'mate'>[] | null
  playedAt: Date
}

/** Ce que chaque plateforme sait faire. */
export interface PlatformClient {
  /**
   * Cherche un joueur.
   * Renvoie null s'il n'existe pas.
   */
  findPlayer(username: string): Promise<PlatformPlayer | null>
  /** Dernières parties, de la plus récente à la plus ancienne. */
  latestGames(username: string, max: number): Promise<ImportedGame[]>
}

/** La plateforme ne répond pas ou refuse la requête. */
export class PlatformUnavailable extends Error {}

/** Les parties plus courtes sont ignorées : 10 coups complets. */
export const MINIMUM_PLIES = 20
