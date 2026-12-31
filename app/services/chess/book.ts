import { readFileSync } from 'node:fs'

/** Positions connues, lues au premier appel. */
let positions: Record<string, string | null> | null = null

/**
 * Famille de l'ouverture à laquelle appartient une position.
 * Renvoie null pour une position de passage sans nom, et undefined hors de toute ouverture.
 * La liste vient des ouvertures publiées par Lichess (github.com/lichess-org/chess-openings,
 * domaine public).
 */
export function bookOpening(fen: string): string | null | undefined {
  positions ??= JSON.parse(
    readFileSync(new URL('../../../content/book.json', import.meta.url), 'utf8')
  ) as Record<string, string | null>

  return positions[fen.split(' ').slice(0, 3).join(' ')]
}
