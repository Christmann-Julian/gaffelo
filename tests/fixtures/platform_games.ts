/** Coups de la partie Lichess, en notation courte. */
const MOVES = 'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 O-O Re1 a6 Bb3 Ba7 h3 h6 Nbd2 Re8 Nf1 Be6'

/**
 * Partie gagnée par Demo avec les blancs, comme une ligne de https://lichess.org/api/games/user/{username}
 */
export function lichessGame(id: string) {
  return {
    id,
    variant: 'standard',
    speed: 'rapid',
    createdAt: Date.UTC(2026, 11, 1),
    winner: 'white' as const,
    players: {
      white: { user: { id: 'demo', name: 'Demo' } },
      black: { user: { id: 'rival', name: 'Rival' } },
    },
    opening: { eco: 'C50', name: 'Italian Game: Giuoco Pianissimo' },
    moves: MOVES,
  }
}

/**
 * Partie perdue par Demo avec les noirs, comme celles de https://api.chess.com/pub/player/{username}/games/{year}/{month}
 */
export const chessComGame = {
  uuid: '6f1b0c1e-0000-11f0-9000-000000000001',
  pgn: `[White "Rival"]
[Black "Demo"]
[Result "1-0"]
[ECO "C50"]
[ECOUrl "https://www.chess.com/openings/Italian-Game-4.d3"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. O-O d6 6. c3 O-O 7. Re1 a6 8. Bb3 Ba7 9. h3 h6 10. Nbd2 Re8 1-0`,
  end_time: Date.UTC(2026, 11, 1) / 1000,
  time_class: 'rapid',
  rules: 'chess',
  white: { username: 'Rival', result: 'win' },
  black: { username: 'Demo', result: 'resigned' },
}
