import { Chess } from 'chess.js'
import { PlatformHttp } from './http.js'
import { MINIMUM_PLIES, type ImportedGame, type PlatformClient } from './types.js'

interface LichessSide {
  user?: { id: string; name: string }
}

interface LichessGame {
  id: string
  variant: string
  speed: string
  createdAt: number
  winner?: 'white' | 'black'
  players: { white: LichessSide; black: LichessSide }
  opening?: { eco: string; name: string }
  moves?: string
  analysis?: { eval?: number; mate?: number }[]
}

const http = new PlatformHttp()

/**
 * Convertit une partie de Lichess.
 * Renvoie null pour une variante, une partie trop courte ou sans adversaire connu.
 */
export function parseLichessGame(game: LichessGame, username: string): ImportedGame | null {
  const color = game.players.white.user?.id === username.toLowerCase() ? 'white' : 'black'
  const opponent = game.players[color === 'white' ? 'black' : 'white'].user
  if (game.variant !== 'standard' || !opponent || !game.moves) return null

  const chess = new Chess()
  const moves = game.moves.split(' ').map((san) => chess.move(san).lan)
  if (moves.length < MINIMUM_PLIES) return null

  return {
    externalId: game.id,
    color,
    opponentName: opponent.name,
    result: !game.winner ? 'draw' : game.winner === color ? 'win' : 'loss',
    timeClass: game.speed,
    eco: game.opening?.eco ?? null,
    openingName: game.opening?.name ?? null,
    moves,
    platformEvals:
      game.analysis?.length === moves.length
        ? game.analysis.map((item) => ({ cp: item.eval ?? null, mate: item.mate ?? null }))
        : null,
    playedAt: new Date(game.createdAt),
  }
}

/** Lecture des joueurs et des parties sur Lichess. */
export const lichess: PlatformClient = {
  async findPlayer(username) {
    const response = await http.get(
      `https://lichess.org/api/user/${encodeURIComponent(username)}`,
      { timeout: 3000 }
    )

    if (!response) return null
    const player = (await response.json()) as {
      username: string
      disabled?: boolean
      perfs?: Record<string, { games: number; rating: number }>
    }

    if (player.disabled) return null
    const perf = [player.perfs?.rapid, player.perfs?.blitz].find((item) => item && item.games > 0)

    return { username: player.username, rating: perf?.rating ?? null }
  },

  async latestGames(username, max) {
    const query = new URLSearchParams({
      max: String(max + 10),
      perfType: 'blitz,rapid,classical',
      opening: 'true',
      evals: 'true',
      clocks: 'false',
    })

    const response = await http.get(
      `https://lichess.org/api/games/user/${encodeURIComponent(username)}?${query}`,
      { accept: 'application/x-ndjson', timeout: 60_000 }
    )

    if (!response) return []
    const text = await response.text()

    return text
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => parseLichessGame(JSON.parse(line), username))
      .filter((game) => game !== null)
      .slice(0, max)
  },
}
