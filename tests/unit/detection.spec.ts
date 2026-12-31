import env from '#start/env'
import { Chess } from 'chess.js'
import { test } from '@japa/runner'
import { detectMoments } from '#services/detection/index'
import { Stockfish } from '#services/engine/stockfish'
import { evaluateGame } from '#services/engine/evaluate_game'

/** Convertit des coups en notation courte vers celle du moteur, comme « e2e4 ». */
function uci(sans: string) {
  const chess = new Chess()
  return sans.split(' ').map((san) => chess.move(san).lan)
}

/** La recherche des erreurs dans une partie, avec le vrai Stockfish. */
test.group('Detection', (group) => {
  group.each.timeout(20_000)
  /** Moteur partagé par tous les tests du groupe. */
  let engine: Stockfish
  group.setup(async () => {
    engine = new Stockfish(env.get('STOCKFISH_PATH'))
    await engine.start()
    return () => engine.stop()
  })

  /** Analyse une partie et renvoie les moments trouvés pour ce joueur. */
  async function detect(sans: string, color: 'white' | 'black', result: 'win' | 'loss' | 'draw') {
    const input = { color, result, moves: uci(sans), platformEvals: null }
    const { game } = await evaluateGame(engine, input, 50_000)
    return detectMoments(game)
  }

  /** 4… h6 laisse passer la menace Cxf7 : c'est L'Ombre, et d5 était un bon coup. */
  test('page 42: 4... h6 lets L’Ombre through', async ({ assert }) => {
    const moments = await detect(
      'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 h6 Nxf7 Qe7 Nxh8 d5 exd5 Nd4 O-O Bg4',
      'black',
      'loss'
    )
    const h6 = moments.find((moment) => moment.ply === 7)
    assert.equal(h6?.adversary, 'shadow')
    assert.equal(h6?.refutation, 'g5f7')
    assert.include(h6!.goodMoves, 'd7d5')
  })

  /** Une dame posée sur une case attaquée, c'est La Distraite. */
  test('a piece moved to an attacked square is La Distraite', async ({ assert }) => {
    const moments = await detect(
      'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Ng5 d6 Qg4 Bxg4',
      'white',
      'loss'
    )
    assert.equal(moments.find((moment) => moment.ply === 12)?.adversary, 'scatterbrain')
  })

  /** Une fourchette de cavalier manquée, c'est La Fourche. */
  test('a missed knight fork is La Fourche', async ({ assert }) => {
    const moment = {
      ply: 40,
      fen: 'r3k2r/pp3ppp/8/1N6/8/8/PPP2PPP/R4RK1 w kq - 0 1',
      lastMove: null,
      played: 'f1e1',
      before: { cp: 500, mate: null, pv: ['b5c7', 'e8d7', 'c7a8', 'h8a8'] },
      after: { cp: 20, mate: null, pv: ['e8f8'] },
      passed: null,
      goodMoves: ['b5c7'],
    }
    const [found] = detectMoments({ color: 'w', result: 'draw', moves: [moment] })
    assert.equal(found.adversary, 'fork')
  })

  /** Une partie bien jouée n'a aucune occasion manquée. */
  test('a clean game has no missed moment', async ({ assert }) => {
    const moments = await detect(
      'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6',
      'white',
      'draw'
    )
    assert.lengthOf(
      moments.filter((moment) => moment.kind === 'missed'),
      0
    )
  })
})
