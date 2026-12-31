import { Chess } from 'chess.js'
import { test } from '@japa/runner'
import { judgeMoves } from '#services/detection/quality'

/**
 * Juge les coups d'une partie et renvoie leur qualité.
 * « scores » contient l'évaluation après chaque coup, « best » les meilleurs coups connus et « mistakes » les coups déjà présentés comme des erreurs.
 */
function judge(
  sans: string,
  scores: number[],
  best: Record<number, string> = {},
  mistakes: number[] = []
) {
  const chess = new Chess()
  const played = sans.split(' ').map((san) => chess.move(san))
  const positions = [0, ...scores].map((cp) => ({ cp, mate: null }))
  const moves = Object.entries(best).map(([key, uci]) => {
    const ply = Number(key)
    return {
      ply,
      fen: played[ply].before,
      lastMove: null,
      played: played[ply].lan,
      before: { ...positions[ply], pv: [uci] },
      after: { ...positions[ply + 1], pv: [] },
      passed: null,
      goodMoves: [],
    }
  })
  return judgeMoves(
    played.map((move) => move.lan),
    { positions, moves },
    new Set(mistakes)
  ).map((move) => move.quality)
}

/** Le classement des coups, du coup brillant à la gaffe. */
test.group('Quality of the moves', () => {
  /**
   * Les coups connus sont de la théorie, les suivants sont classés selon ce qu'ils coûtent.
   * a5, h5 et la suite ne sont dans aucune ouverture.
   */
  test('book, then what each move costs', ({ assert }) => {
    const sans = 'e4 e5 a4 h5 a5 h4 h3 a6 Ra4 b6'
    const scores = [20, 20, 0, 10, -30, 45, 45, 45, -100, 300]
    assert.deepEqual(judge(sans, scores).slice(0, 2), ['book', 'book'])
    assert.deepEqual(judge(sans, scores).slice(4), [
      'good',
      'inaccuracy',
      'excellent',
      'excellent',
      'mistake',
      'blunder',
    ])
  })

  /** Le nom de l'ouverture se précise à chaque coup de théorie, puis disparaît. */
  test('names the opening while the moves are in the book', ({ assert }) => {
    const chess = new Chess()
    const moves = 'e4 e5 Nf3 Nc6 Bc4 a5'.split(' ').map((san) => chess.move(san).lan)
    const positions = Array.from({ length: 7 }, () => ({ cp: 20, mate: null }))
    const judged = judgeMoves(moves, { positions, moves: [] }, new Set())
    assert.equal(judged[0].opening, "King's Pawn Game")
    assert.equal(judged[4].opening, 'Italian Game')
    assert.isNull(judged[5].opening)
  })

  /** Un coup faible est accompagné de la suite qu'il fallait jouer, un bon coup non. */
  test('a weak move comes with what should have been played', ({ assert }) => {
    const chess = new Chess()
    const moves = 'e4 e5 Ke2 Nc6'.split(' ').map((san) => chess.move(san))
    const positions = [20, 20, 20, -100, -100].map((cp) => ({ cp, mate: null }))
    const own = {
      ply: 2,
      fen: moves[2].before,
      lastMove: 'e7e5',
      played: 'e1e2',
      before: { ...positions[2], pv: ['g1f3', 'b8c6'] },
      after: { ...positions[3], pv: ['b8c6'] },
      passed: null,
      goodMoves: [],
    }
    const evaluations = { positions, moves: [own] }
    const judged = judgeMoves(
      moves.map((move) => move.lan),
      evaluations,
      new Set()
    )
    assert.deepEqual(
      judged[2].line.map((move) => move.san),
      ['Nf3', 'Nc6']
    )
    assert.isEmpty(judged[3].line)
  })

  /** Punir une erreur adverse est un très bon coup, la laisser passer est une occasion manquée. */
  test('a gift accepted is great, a gift refused is missed', ({ assert }) => {
    const best = { 4: 'h5e5' }
    const scores = [20, 20, 0, 900]
    assert.equal(judge('e4 e5 Qh5 Ke7 Qxe5+', [...scores, 1000], best)[4], 'great')
    assert.equal(judge('e4 e5 Qh5 Ke7 a3', [...scores, 0], best)[4], 'miss')
  })

  /**
   * Le meilleur coup est brillant quand il sacrifie une pièce.
   * Dans une partie déjà largement gagnée, il reste seulement le meilleur.
   */
  test('the best move is brilliant when it gives a piece', ({ assert }) => {
    const sans = 'e4 e5 Nf3 Nc6 Bc4 h6 a3 a6 Bxf7+'
    const scores = [20, 20, 20, 20, 20, 30, 30, 40, 40]
    assert.equal(judge(sans, scores, { 8: 'c4f7' })[8], 'brilliant')
    assert.equal(judge(sans, Array(9).fill(900), { 8: 'c4f7' })[8], 'best')
  })

  /** Un coup déjà présenté comme une erreur n'est jamais félicité. */
  test('a move shown as a mistake is never praised', ({ assert }) => {
    assert.equal(judge('e4 e5 Nf3', [20, 20, 20], {}, [2])[2], 'mistake')
  })
})
