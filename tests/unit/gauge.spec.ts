import { test } from '@japa/runner'
import { computeGauges, type GaugeMoment, mainAdversary, nextStatus } from '#services/gauge/gauge'

/** Une menace non parée, qui coûte peu. */
const shadow: GaugeMoment = { adversary: 'shadow', loss: 20 }
/** Une fourchette manquée, qui coûte deux fois plus. */
const fork: GaugeMoment = { adversary: 'fork', loss: 40 }

/** Le calcul de la jauge et le choix de l'adversaire. */
test.group('Gauge', () => {
  /** La jauge compte les parties touchées, pas le nombre d'erreurs. */
  test('counts games, not mistakes', ({ assert }) => {
    const gauges = computeGauges([[shadow, shadow, fork], [shadow], []])
    assert.equal(gauges.shadow.count, 2)
    assert.equal(gauges.shadow.loss, 60)
    assert.equal(gauges.fork.count, 1)
  })

  /** Seules les 20 dernières parties comptent. */
  test('only looks at the 20 latest games', ({ assert }) => {
    const games = Array.from({ length: 25 }, () => [shadow])
    assert.equal(computeGauges(games).shadow.count, 20)
  })

  /** L'adversaire principal est le plus fréquent et, à égalité, celui qui coûte le plus. */
  test('names the most frequent adversary, the costliest one if tied', ({ assert }) => {
    const tied = [
      [shadow, fork],
      [shadow, fork],
      [shadow, fork],
    ]
    assert.equal(mainAdversary(computeGauges(tied), 10), 'fork')
    assert.equal(mainAdversary(computeGauges([...tied, [shadow]]), 10), 'shadow')
  })

  /** Aucun adversaire n'est désigné avec moins de 10 parties ou moins de 3 parties touchées. */
  test('names nobody with too few games or too few mistakes', ({ assert }) => {
    const gauges = computeGauges([[shadow], [shadow], [shadow]])
    assert.isNull(mainAdversary(gauges, 9))
    assert.isNull(mainAdversary(computeGauges([[shadow], [shadow]]), 20))
  })

  /** Un adversaire est vaincu à 2 parties ou moins et revient à partir de 4. */
  test('defeated at 2, back at 4', ({ assert }) => {
    assert.equal(nextStatus('current', 3), 'current')
    assert.equal(nextStatus('current', 2), 'defeated')
    assert.equal(nextStatus('defeated', 3), 'defeated')
    assert.equal(nextStatus('defeated', 4), 'waiting')
    assert.equal(nextStatus('waiting', 0), 'waiting')
  })
})
