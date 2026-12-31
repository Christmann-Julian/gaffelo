import { Chess } from 'chess.js'
import Puzzle from '#models/puzzle'
import type User from '#models/user'
import { tryMove } from '#services/chess/position'
import type { Adversary } from '#services/detection/types'

export const PUZZLE_THEMES = [
  'fork',
  'pin',
  'skewer',
  'mateIn1',
  'mateIn2',
  'discoveredAttack',
  'rookEndgame',
  'hangingPiece',
] as const
export type PuzzleTheme = (typeof PUZZLE_THEMES)[number]

export const LEVELS = ['easy', 'medium', 'hard'] as const
export type Level = (typeof LEVELS)[number]

/** Thèmes de Lichess qui servent à s'entraîner contre chaque adversaire. */
export const ADVERSARY_THEMES: Record<Adversary, string[]> = {
  scatterbrain: ['hangingPiece'],
  shadow: ['defensiveMove'],
  fork: ['fork'],
  fog: ['opening'],
  nibbler: ['endgame'],
}

const DEFAULT_RATING = 1200
const LEVEL_GAP: Record<Level, number> = { easy: -300, medium: 0, hard: 300 }

/** Classement du joueur sur ses comptes d'échecs, ou un niveau moyen s'il n'est pas connu. */
export async function ratingOf(user: User | null) {
  if (!user) return DEFAULT_RATING
  const links = await user.related('chessProfiles').query().preload('chessProfile')
  return links.find((link) => link.chessProfile.rating)?.chessProfile.rating ?? DEFAULT_RATING
}

/**
 * Tire des puzzles au hasard parmi les plus proches d'un classement.
 * Une fourchette qui mate est annoncée comme un mat. Elle est écartée, sauf si le thème demandé
 * est un mat.
 */
export async function pickPuzzles(options: {
  rating: number
  count: number
  themes?: string[]
  exclude?: number[]
}) {
  const query = Puzzle.query().orderByRaw('abs(rating - ?)', [options.rating]).limit(60)
  if (options.themes) {
    query.whereRaw('themes && ?::text[]', [options.themes])
    if (!options.themes.some((theme) => theme.startsWith('mate'))) {
      query.whereRaw("not 'mate' = any(themes)")
    }
  }
  if (options.exclude?.length) query.whereNotIn('id', options.exclude)
  const near = await query
  return near.sort(() => Math.random() - 0.5).slice(0, options.count)
}

/** Classement visé selon la difficulté choisie. */
export function levelRating(rating: number, level: Level) {
  return rating + LEVEL_GAP[level]
}

export type LineResult =
  | { correct: false }
  | { correct: true; done: true }
  | { correct: true; done: false; reply: string; nextStep: number }

/**
 * Vérifie un coup d'une suite.
 * Comme sur Lichess, tout échec et mat est accepté.
 */
export function playLine(fen: string, line: string[], step: number, move: string): LineResult {
  const chess = new Chess(fen)
  for (const uci of line.slice(0, step)) tryMove(chess, uci)
  if (step >= line.length || !tryMove(chess, move)) return { correct: false }
  if (move !== line[step] && !chess.isCheckmate()) return { correct: false }
  const reply = line[step + 1]
  if (!reply || chess.isCheckmate()) return { correct: true, done: true }
  return { correct: true, done: false, reply, nextStep: step + 2 }
}

/** Position atteinte après quelques coups d'une suite. */
export function positionAt(fen: string, line: string[], step: number) {
  const chess = new Chess(fen)
  for (const uci of line.slice(0, step)) tryMove(chess, uci)
  return chess.fen()
}
