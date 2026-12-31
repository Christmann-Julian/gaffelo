import { ADVERSARIES, type Adversary } from '#services/detection/types'

/** Nombre de parties prises en compte par la jauge. */
export const GAUGE_WINDOW = 20
/** À ce nombre ou en dessous, l'adversaire est vaincu. */
export const GAUGE_GOAL = 2
/** Un adversaire vaincu revient à partir de ce nombre. */
export const GAUGE_COMEBACK = 4
/** En dessous de ce nombre de parties, aucun adversaire ne peut être désigné. */
export const MINIMUM_GAMES = 10

export interface GaugeMoment {
  adversary: Adversary
  loss: number
}

export type Gauges = Record<Adversary, { count: number; loss: number }>

/**
 * Compte les parties où chaque adversaire apparaît.
 * Attend les erreurs des dernières parties, GAUGE_WINDOW au plus.
 */
export function computeGauges(games: GaugeMoment[][]): Gauges {
  const gauges = Object.fromEntries(
    ADVERSARIES.map((adversary) => [adversary, { count: 0, loss: 0 }])
  ) as Gauges

  for (const moments of games.slice(0, GAUGE_WINDOW)) {
    for (const adversary of new Set(moments.map((moment) => moment.adversary))) {
      gauges[adversary].count++
    }
    for (const moment of moments) gauges[moment.adversary].loss += moment.loss
  }
  return gauges
}

/**
 * Adversaire le plus fréquent.
 * À égalité, celui qui a coûté le plus de chances de gagner.
 */
export function mainAdversary(gauges: Gauges, games: number): Adversary | null {
  if (games < MINIMUM_GAMES) return null
  const [first] = ADVERSARIES.filter((adversary) => gauges[adversary].count > GAUGE_GOAL).sort(
    (a, b) => gauges[b].count - gauges[a].count || gauges[b].loss - gauges[a].loss
  )
  return first ?? null
}

export type AdversaryStatus = 'waiting' | 'current' | 'defeated'

/** Nouvel état d'un adversaire, une fois sa jauge recalculée. */
export function nextStatus(status: AdversaryStatus, count: number): AdversaryStatus {
  if (status === 'current' && count <= GAUGE_GOAL) return 'defeated'
  if (status === 'defeated' && count >= GAUGE_COMEBACK) return 'waiting'
  return status
}
