import { Chess } from 'chess.js'
import { openingFromUrl } from '#services/openings'
import { PlatformHttp } from './http.js'
import { MINIMUM_PLIES, type ImportedGame, type PlatformClient } from './types.js'

interface ChessComSide {
  username: string
  result: string
}

interface ChessComGame {
  uuid: string
  pgn?: string
  end_time: number
  time_class: string
  rules: string
  white: ChessComSide
  black: ChessComSide
}

const http = new PlatformHttp()
const TIME_CLASSES = ['blitz', 'rapid', 'daily']

/**
 * Convertit une partie de Chess.com.
 * Renvoie null pour une variante, une cadence ignorée ou une partie trop courte.
 */
export function parseChessComGame(game: ChessComGame, username: string): ImportedGame | null {
  if (game.rules !== 'chess' || !TIME_CLASSES.includes(game.time_class) || !game.pgn) return null
  const color = game.white.username.toLowerCase() === username.toLowerCase() ? 'white' : 'black'
  const opponent = game[color === 'white' ? 'black' : 'white']

  const chess = new Chess()
  try {
    chess.loadPgn(game.pgn)
  } catch {
    return null
  }

  const headers = chess.getHeaders()
  if (headers.SetUp === '1') return null

  const moves = chess.history({ verbose: true }).map((move) => move.lan)
  if (moves.length < MINIMUM_PLIES) return null

  return {
    externalId: game.uuid,
    color,
    opponentName: opponent.username,
    result: game[color].result === 'win' ? 'win' : opponent.result === 'win' ? 'loss' : 'draw',
    timeClass: game.time_class,
    eco: headers.ECO ?? null,
    openingName: openingFromUrl(headers.ECOUrl),
    moves,
    platformEvals: null,
    playedAt: new Date(game.end_time * 1000),
  }
}

/**
 * Lecture des joueurs et des parties sur Chess.com.
 * Les parties y sont rangées par mois. On remonte jusqu'à en avoir assez.
 */
export const chessCom: PlatformClient = {
  async findPlayer(username) {
    const base = `https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}`
    const response = await http.get(base, { timeout: 3000 })

    if (!response) return null

    const player = (await response.json()) as { username: string; url?: string }
    const stats = await http.get(`${base}/stats`, { timeout: 3000 }).catch(() => null)
    const ratings = stats
      ? ((await stats.json()) as Record<string, { last?: { rating: number } } | undefined>)
      : {}

    return {
      username: player.url?.split('/').pop() ?? player.username,
      rating: ratings.chess_rapid?.last?.rating ?? ratings.chess_blitz?.last?.rating ?? null,
    }
  },

  async latestGames(username, max) {
    const base = `https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}`
    const response = await http.get(`${base}/games/archives`, { timeout: 20_000 })

    if (!response) return []

    const { archives } = (await response.json()) as { archives: string[] }

    const games: ImportedGame[] = []
    for (const url of archives.reverse().slice(0, 24)) {
      if (!url.startsWith('https://api.chess.com/')) continue
      const month = await http.get(url, { timeout: 60_000 })

      if (!month) continue
      const body = (await month.json()) as { games: ChessComGame[] }

      games.push(
        ...body.games
          .map((game) => parseChessComGame(game, username))
          .filter((game) => game !== null)
          .sort((a, b) => b.playedAt.getTime() - a.playedAt.getTime())
      )
      if (games.length >= max) break
    }

    return games.slice(0, max)
  },
}
