import { Chess } from 'chess.js'
import { type Evaluation, passTurn, tryMove, winChance } from '#services/chess/position'
import { MISTAKE_THRESHOLD, type EvaluatedGame } from '#services/detection/types'
import type { Stockfish } from './stockfish.js'

/** Partie à évaluer. */
export interface GameToEvaluate {
  color: 'white' | 'black'
  result: 'win' | 'loss' | 'draw'
  moves: string[]
  platformEvals: Pick<Evaluation, 'cp' | 'mate'>[] | null
}

/** Résultat de l'évaluation d'une partie. */
export interface GameEvaluation {
  positions: Pick<Evaluation, 'cp' | 'mate'>[]
  game: EvaluatedGame
}

/** Au-delà de cet écart, un coup n'est plus aussi bon que le meilleur. */
const GOOD_MOVE_MARGIN = 4

/** Évaluation d'une partie finie. Mat ou nulle. */
function finalEvaluation(chess: Chess): Evaluation {
  if (chess.isCheckmate()) return { cp: null, mate: chess.turn() === 'w' ? -1 : 1, pv: [] }
  return { cp: 0, mate: null, pv: [] }
}

/**
 * Évalue une partie. D'abors toutes les positions, puis chaque coup du joueur en détail.
 * Les évaluations de la plateforme n'ont pas de suite de coups. Le moteur ne reprend alors que les
 * coups qui semblent suspects.
 */
export async function evaluateGame(
  engine: Stockfish,
  input: GameToEvaluate,
  nodes: number
): Promise<GameEvaluation> {
  const color = input.color === 'white' ? 'w' : 'b'
  const chess = new Chess()
  const fens = [chess.fen()]
  for (const uci of input.moves) {
    if (!tryMove(chess, uci)) throw new Error(`Illegal move ${uci}`)
    fens.push(chess.fen())
  }

  const search = async (fen: string, budget: number) => {
    const [best] = await engine.evaluate(fen, budget)
    return best
  }

  const cache = new Map<number, Evaluation>()
  const evaluate = async (index: number) => {
    if (!cache.has(index)) {
      const position = new Chess(fens[index])
      cache.set(
        index,
        position.isGameOver() ? finalEvaluation(position) : await search(fens[index], nodes)
      )
    }
    return cache.get(index)!
  }

  const known = input.platformEvals?.length === input.moves.length ? input.platformEvals : null
  const quick = async (index: number): Promise<Evaluation> => {
    if (!known) return evaluate(index)
    return index === 0 ? { cp: 20, mate: null, pv: [] } : { ...known[index - 1], pv: [] }
  }

  const positions: GameEvaluation['positions'] = []
  for (const index of fens.keys()) {
    const { cp, mate } = await quick(index)
    positions.push({ cp, mate })
  }

  const moves: EvaluatedGame['moves'] = []
  for (const [ply, played] of input.moves.entries()) {
    if ((ply % 2 === 0) !== (color === 'w')) continue

    const drop = winChance(positions[ply], color) - winChance(positions[ply + 1], color)
    const suspicious = drop >= MISTAKE_THRESHOLD / 2
    const before = suspicious ? await evaluate(ply) : await quick(ply)
    const after = suspicious ? await evaluate(ply + 1) : await quick(ply + 1)

    const passedFen = passTurn(fens[ply])
    const passed = passedFen
      ? await search(passedFen, suspicious ? nodes : Math.ceil(nodes / 5))
      : null

    let goodMoves: string[] = []
    if (suspicious) {
      const lines = await engine.evaluate(fens[ply], nodes * 2, 5)
      const best = winChance(lines[0], color)
      goodMoves = lines
        .filter((line) => best - winChance(line, color) <= GOOD_MOVE_MARGIN)
        .map((line) => line.pv[0])
      if (before.pv[0] && !goodMoves.includes(before.pv[0])) goodMoves.push(before.pv[0])
    }

    moves.push({
      ply,
      fen: fens[ply],
      lastMove: input.moves[ply - 1] ?? null,
      played,
      before,
      after,
      passed,
      goodMoves,
    })
  }

  return { positions, game: { color, result: input.result, moves } }
}
