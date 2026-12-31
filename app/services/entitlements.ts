import type User from '#models/user'

export type Plan = 'free' | 'premium'

/**
 * Ce que permet chaque offre.
 * C'est le seul endroit où ces règles sont écrites.
 * Null veut dire illimité.
 */
const PLANS = {
  free: {
    firstReviewGames: 20,
    monthlyGames: 5,
    dailySessions: 1,
    chooseAdversary: false,
    allCourses: false,
    historyDays: 30,
  },
  premium: {
    firstReviewGames: 100,
    monthlyGames: null,
    dailySessions: null,
    chooseAdversary: true,
    allCourses: true,
    historyDays: null,
  },
} as const satisfies Record<
  Plan,
  {
    firstReviewGames: number
    monthlyGames: number | null
    dailySessions: number | null
    chooseAdversary: boolean
    allCourses: boolean
    historyDays: number | null
  }
>

/** Nombre de parties relues pour un visiteur sans compte. */
export const GUEST_REVIEW_GAMES = 20

/** Offre du joueur. Premium si son abonnement est ouvert, gratuite sinon. */
export async function planOf(user: User): Promise<Plan> {
  const subscription = await user.related('subscription').query().first()
  return subscription?.isOpen ? 'premium' : 'free'
}

/** Offre du joueur, avec tout ce qu'elle permet. */
export async function entitlementsOf(user: User) {
  const plan = await planOf(user)
  return { plan, ...PLANS[plan] }
}

export type Entitlements = Awaited<ReturnType<typeof entitlementsOf>>
