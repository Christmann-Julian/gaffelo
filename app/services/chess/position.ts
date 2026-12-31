import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js'

/** Valeur des pièces, en pions. */
export const PIECE_VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }

/** Évaluation d'une position par le moteur, du point de vue des Blancs. */
export interface Evaluation {
  cp: number | null
  mate: number | null
  pv: string[]
}

/** Sépare un coup UCI. Case de départ, case d'arrivée et promotion. */
export function parseUci(uci: string) {
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    promotion: uci[4] as PieceSymbol | undefined,
  }
}

/** L'autre couleur. */
export function opposite(color: Color): Color {
  return color === 'w' ? 'b' : 'w'
}

/** Chances de gagner d'une couleur, de 0 à 100, avec la formule publiée par Lichess. */
export function winChance(evaluation: Pick<Evaluation, 'cp' | 'mate'>, color: Color) {
  let white: number

  if (evaluation.mate !== null) {
    white = evaluation.mate > 0 ? 100 : 0
  } else {
    const cp = Math.max(-1000, Math.min(1000, evaluation.cp ?? 0))
    white = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1)
  }

  return color === 'w' ? white : 100 - white
}

/**
 * Joue un coup.
 * Renvoie null s'il n'est pas légal.
 */
export function tryMove(chess: Chess, uci: string): Move | null {
  try {
    return chess.move(parseUci(uci))
  } catch {
    return null
  }
}

/**
 * Même position, avec le trait à l'autre joueur.
 * Null si un roi restait en échec.
 */
export function passTurn(fen: string): string | null {
  const chess = new Chess(fen)

  if (chess.inCheck()) return null

  const [board, turn, castling, , half, full] = fen.split(' ')
  const passed = `${board} ${turn === 'w' ? 'b' : 'w'} ${castling} - ${half} ${full}`

  return new Chess(passed).isGameOver() ? null : passed
}

/** Matériel gagné le long d'une suite par le joueur au trait, une fois les prises terminées. */
export function materialGain(fen: string, line: string[]): number {
  const chess = new Chess(fen)
  let gain = 0
  let settled = 0

  for (const [index, uci] of line.slice(0, 8).entries()) {
    const move = tryMove(chess, uci)
    if (!move) break

    let value = move.captured ? PIECE_VALUES[move.captured] : 0
    if (move.promotion) value += PIECE_VALUES[move.promotion] - 1

    const mine = index % 2 === 0
    if (mine && index > 0 && value === 0 && !move.san.includes('+')) break

    gain += mine ? value : -value
    if (!mine) settled = gain
    if (chess.isCheckmate()) return mine ? 100 : -100
    if (!mine && value === 0 && index > 4) break
  }

  return line.length === 1 ? gain : settled
}

/** Une pièce attaquée et sa case. */
export interface Target {
  square: Square
  piece: PieceSymbol
}

/** Pièces de valeur attaquées par la pièce qui vient d'arriver sur une case. */
export function attackedTargets(chess: Chess, from: Square): Target[] {
  const attacker = chess.get(from)

  if (!attacker) return []

  const targets: Target[] = []

  for (const row of chess.board()) {
    for (const piece of row) {
      if (!piece || piece.color === attacker.color || piece.type === 'p') continue
      if (!chess.attackers(piece.square, attacker.color).includes(from)) continue
      const defended = chess.attackers(piece.square, piece.color).length > 0
      if (!defended || PIECE_VALUES[piece.type] > PIECE_VALUES[attacker.type]) {
        targets.push({ square: piece.square, piece: piece.type })
      }
    }
  }

  return targets.sort((a, b) => PIECE_VALUES[b.piece] - PIECE_VALUES[a.piece])
}

/**
 * Ce que fait un coup, en des termes qu'un joueur comprend.
 * L'interface écrit le texte à partir de phrases traduites.
 */
export interface MoveIdea {
  kind: 'mate' | 'fork' | 'capture' | 'check' | 'quiet'
  uci: string
  san: string
  piece: PieceSymbol
  captured: PieceSymbol | null
  targets: Target[]
}

/** Décrit un coup : mat, fourchette, prise, échec ou coup calme. */
export function describeMove(fen: string, uci: string): MoveIdea | null {
  const chess = new Chess(fen)
  const move = tryMove(chess, uci)
  if (!move) return null
  const targets = attackedTargets(chess, move.to)
  const kind = chess.isCheckmate()
    ? 'mate'
    : targets.length >= 2
      ? 'fork'
      : move.captured
        ? 'capture'
        : chess.inCheck()
          ? 'check'
          : 'quiet'
  return {
    kind,
    uci,
    san: move.san,
    piece: move.piece,
    captured: move.captured ?? null,
    targets: targets.slice(0, 2),
  }
}

/** Écrit un coup en notation d'échecs. « g1f3 » donne « Nf3 ». */
export function toSan(fen: string, uci: string): string {
  return tryMove(new Chess(fen), uci)?.san ?? uci
}

/** Finale : une dame ou deux pièces au plus de chaque côté, en plus des pions. */
export function isEndgame(chess: Chess) {
  const material = { w: 0, b: 0 }

  for (const row of chess.board()) {
    for (const piece of row) {
      if (piece && piece.type !== 'k' && piece.type !== 'p') {
        material[piece.color] += PIECE_VALUES[piece.type]
      }
    }
  }

  return material.w <= 10 && material.b <= 10
}
