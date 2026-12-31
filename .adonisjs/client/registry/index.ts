/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'home': {
    methods: ["GET","HEAD"],
    pattern: '/',
    tokens: [[0,"/"]],
    types: placeholder as Registry['home']['types'],
  },
  'pricing': {
    methods: ["GET","HEAD"],
    pattern: '/tarifs',
    tokens: [[0,"tarifs"]],
    types: placeholder as Registry['pricing']['types'],
  },
  'legal.notice': {
    methods: ["GET","HEAD"],
    pattern: '/mentions-legales',
    tokens: [[0,"mentions-legales"]],
    types: placeholder as Registry['legal.notice']['types'],
  },
  'legal.privacy': {
    methods: ["GET","HEAD"],
    pattern: '/confidentialite',
    tokens: [[0,"confidentialite"]],
    types: placeholder as Registry['legal.privacy']['types'],
  },
  'legal.terms': {
    methods: ["GET","HEAD"],
    pattern: '/conditions',
    tokens: [[0,"conditions"]],
    types: placeholder as Registry['legal.terms']['types'],
  },
  'locale.update': {
    methods: ["POST"],
    pattern: '/langue',
    tokens: [[0,"langue"]],
    types: placeholder as Registry['locale.update']['types'],
  },
  'analysis.store': {
    methods: ["POST"],
    pattern: '/analyser',
    tokens: [[0,"analyser"]],
    types: placeholder as Registry['analysis.store']['types'],
  },
  'analysis.progress': {
    methods: ["GET","HEAD"],
    pattern: '/analyse-en-cours/:id',
    tokens: [[0,"analyse-en-cours"],[1,"id"]],
    types: placeholder as Registry['analysis.progress']['types'],
  },
  'analysis.state': {
    methods: ["GET","HEAD"],
    pattern: '/analyse-en-cours/:id/etat',
    tokens: [[0,"analyse-en-cours"],[1,"id"],[0,"etat"]],
    types: placeholder as Registry['analysis.state']['types'],
  },
  'analysis.reveal': {
    methods: ["GET","HEAD"],
    pattern: '/revelation/:id',
    tokens: [[0,"revelation"],[1,"id"]],
    types: placeholder as Registry['analysis.reveal']['types'],
  },
  'puzzles.index': {
    methods: ["GET","HEAD"],
    pattern: '/puzzles',
    tokens: [[0,"puzzles"]],
    types: placeholder as Registry['puzzles.index']['types'],
  },
  'puzzles.play': {
    methods: ["GET","HEAD"],
    pattern: '/puzzles/serie',
    tokens: [[0,"puzzles"],[0,"serie"]],
    types: placeholder as Registry['puzzles.play']['types'],
  },
  'puzzles.answer': {
    methods: ["POST"],
    pattern: '/puzzles/:id/reponse',
    tokens: [[0,"puzzles"],[1,"id"],[0,"reponse"]],
    types: placeholder as Registry['puzzles.answer']['types'],
  },
  'puzzles.solution': {
    methods: ["POST"],
    pattern: '/puzzles/:id/solution',
    tokens: [[0,"puzzles"],[1,"id"],[0,"solution"]],
    types: placeholder as Registry['puzzles.solution']['types'],
  },
  'courses.index': {
    methods: ["GET","HEAD"],
    pattern: '/cours',
    tokens: [[0,"cours"]],
    types: placeholder as Registry['courses.index']['types'],
  },
  'billing.webhook': {
    methods: ["POST"],
    pattern: '/stripe/webhook',
    tokens: [[0,"stripe"],[0,"webhook"]],
    types: placeholder as Registry['billing.webhook']['types'],
  },
  'verify_email.confirm': {
    methods: ["GET","HEAD"],
    pattern: '/verifier-email/:token',
    tokens: [[0,"verifier-email"],[1,"token"]],
    types: placeholder as Registry['verify_email.confirm']['types'],
  },
  'verify_email.show': {
    methods: ["GET","HEAD"],
    pattern: '/verifier-email',
    tokens: [[0,"verifier-email"]],
    types: placeholder as Registry['verify_email.show']['types'],
  },
  'verify_email.resend': {
    methods: ["POST"],
    pattern: '/verifier-email',
    tokens: [[0,"verifier-email"]],
    types: placeholder as Registry['verify_email.resend']['types'],
  },
  'signup.create': {
    methods: ["GET","HEAD"],
    pattern: '/inscription',
    tokens: [[0,"inscription"]],
    types: placeholder as Registry['signup.create']['types'],
  },
  'signup.store': {
    methods: ["POST"],
    pattern: '/inscription',
    tokens: [[0,"inscription"]],
    types: placeholder as Registry['signup.store']['types'],
  },
  'session.create': {
    methods: ["GET","HEAD"],
    pattern: '/connexion',
    tokens: [[0,"connexion"]],
    types: placeholder as Registry['session.create']['types'],
  },
  'session.store': {
    methods: ["POST"],
    pattern: '/connexion',
    tokens: [[0,"connexion"]],
    types: placeholder as Registry['session.store']['types'],
  },
  'password.forgot': {
    methods: ["GET","HEAD"],
    pattern: '/mot-de-passe-oublie',
    tokens: [[0,"mot-de-passe-oublie"]],
    types: placeholder as Registry['password.forgot']['types'],
  },
  'password.send': {
    methods: ["POST"],
    pattern: '/mot-de-passe-oublie',
    tokens: [[0,"mot-de-passe-oublie"]],
    types: placeholder as Registry['password.send']['types'],
  },
  'password.edit': {
    methods: ["GET","HEAD"],
    pattern: '/nouveau-mot-de-passe/:token',
    tokens: [[0,"nouveau-mot-de-passe"],[1,"token"]],
    types: placeholder as Registry['password.edit']['types'],
  },
  'password.update': {
    methods: ["POST"],
    pattern: '/nouveau-mot-de-passe/:token',
    tokens: [[0,"nouveau-mot-de-passe"],[1,"token"]],
    types: placeholder as Registry['password.update']['types'],
  },
  'session.destroy': {
    methods: ["POST"],
    pattern: '/deconnexion',
    tokens: [[0,"deconnexion"]],
    types: placeholder as Registry['session.destroy']['types'],
  },
  'verify_email.update': {
    methods: ["PUT"],
    pattern: '/verifier-email',
    tokens: [[0,"verifier-email"]],
    types: placeholder as Registry['verify_email.update']['types'],
  },
  'verify_email.done': {
    methods: ["GET","HEAD"],
    pattern: '/email-verifie',
    tokens: [[0,"email-verifie"]],
    types: placeholder as Registry['verify_email.done']['types'],
  },
  'onboarding.link': {
    methods: ["GET","HEAD"],
    pattern: '/relier-mes-parties',
    tokens: [[0,"relier-mes-parties"]],
    types: placeholder as Registry['onboarding.link']['types'],
  },
  'today': {
    methods: ["GET","HEAD"],
    pattern: '/aujourdhui',
    tokens: [[0,"aujourdhui"]],
    types: placeholder as Registry['today']['types'],
  },
  'training.store': {
    methods: ["POST"],
    pattern: '/seance',
    tokens: [[0,"seance"]],
    types: placeholder as Registry['training.store']['types'],
  },
  'training.limit': {
    methods: ["GET","HEAD"],
    pattern: '/seance/limite',
    tokens: [[0,"seance"],[0,"limite"]],
    types: placeholder as Registry['training.limit']['types'],
  },
  'training.show': {
    methods: ["GET","HEAD"],
    pattern: '/seance/:id',
    tokens: [[0,"seance"],[1,"id"]],
    types: placeholder as Registry['training.show']['types'],
  },
  'training.summary': {
    methods: ["GET","HEAD"],
    pattern: '/seance/:id/bilan',
    tokens: [[0,"seance"],[1,"id"],[0,"bilan"]],
    types: placeholder as Registry['training.summary']['types'],
  },
  'training.answer': {
    methods: ["POST"],
    pattern: '/seance/:id/exercice/:position/reponse',
    tokens: [[0,"seance"],[1,"id"],[0,"exercice"],[1,"position"],[0,"reponse"]],
    types: placeholder as Registry['training.answer']['types'],
  },
  'training.hint': {
    methods: ["POST"],
    pattern: '/seance/:id/exercice/:position/indice',
    tokens: [[0,"seance"],[1,"id"],[0,"exercice"],[1,"position"],[0,"indice"]],
    types: placeholder as Registry['training.hint']['types'],
  },
  'training.solution': {
    methods: ["POST"],
    pattern: '/seance/:id/exercice/:position/solution',
    tokens: [[0,"seance"],[1,"id"],[0,"exercice"],[1,"position"],[0,"solution"]],
    types: placeholder as Registry['training.solution']['types'],
  },
  'games.index': {
    methods: ["GET","HEAD"],
    pattern: '/analyse',
    tokens: [[0,"analyse"]],
    types: placeholder as Registry['games.index']['types'],
  },
  'games.sync': {
    methods: ["POST"],
    pattern: '/analyse/synchroniser',
    tokens: [[0,"analyse"],[0,"synchroniser"]],
    types: placeholder as Registry['games.sync']['types'],
  },
  'games.paste': {
    methods: ["POST"],
    pattern: '/analyse/pgn',
    tokens: [[0,"analyse"],[0,"pgn"]],
    types: placeholder as Registry['games.paste']['types'],
  },
  'games.show': {
    methods: ["GET","HEAD"],
    pattern: '/analyse/:id',
    tokens: [[0,"analyse"],[1,"id"]],
    types: placeholder as Registry['games.show']['types'],
  },
  'survival.store': {
    methods: ["POST"],
    pattern: '/puzzles/match-a-mort',
    tokens: [[0,"puzzles"],[0,"match-a-mort"]],
    types: placeholder as Registry['survival.store']['types'],
  },
  'survival.show': {
    methods: ["GET","HEAD"],
    pattern: '/puzzles/match-a-mort',
    tokens: [[0,"puzzles"],[0,"match-a-mort"]],
    types: placeholder as Registry['survival.show']['types'],
  },
  'survival.answer': {
    methods: ["POST"],
    pattern: '/puzzles/match-a-mort/reponse',
    tokens: [[0,"puzzles"],[0,"match-a-mort"],[0,"reponse"]],
    types: placeholder as Registry['survival.answer']['types'],
  },
  'courses.show': {
    methods: ["GET","HEAD"],
    pattern: '/cours/:slug',
    tokens: [[0,"cours"],[1,"slug"]],
    types: placeholder as Registry['courses.show']['types'],
  },
  'courses.answer': {
    methods: ["POST"],
    pattern: '/cours/:slug/reponse',
    tokens: [[0,"cours"],[1,"slug"],[0,"reponse"]],
    types: placeholder as Registry['courses.answer']['types'],
  },
  'progress.show': {
    methods: ["GET","HEAD"],
    pattern: '/progres',
    tokens: [[0,"progres"]],
    types: placeholder as Registry['progress.show']['types'],
  },
  'progress.face': {
    methods: ["POST"],
    pattern: '/adversaire',
    tokens: [[0,"adversaire"]],
    types: placeholder as Registry['progress.face']['types'],
  },
  'victory.show': {
    methods: ["GET","HEAD"],
    pattern: '/victoire/:adversary',
    tokens: [[0,"victoire"],[1,"adversary"]],
    types: placeholder as Registry['victory.show']['types'],
  },
  'account.show': {
    methods: ["GET","HEAD"],
    pattern: '/compte',
    tokens: [[0,"compte"]],
    types: placeholder as Registry['account.show']['types'],
  },
  'account.update': {
    methods: ["PUT"],
    pattern: '/compte',
    tokens: [[0,"compte"]],
    types: placeholder as Registry['account.update']['types'],
  },
  'account.destroy': {
    methods: ["DELETE"],
    pattern: '/compte',
    tokens: [[0,"compte"]],
    types: placeholder as Registry['account.destroy']['types'],
  },
  'account.password': {
    methods: ["PUT"],
    pattern: '/compte/mot-de-passe',
    tokens: [[0,"compte"],[0,"mot-de-passe"]],
    types: placeholder as Registry['account.password']['types'],
  },
  'account.preferences': {
    methods: ["PUT"],
    pattern: '/compte/preferences',
    tokens: [[0,"compte"],[0,"preferences"]],
    types: placeholder as Registry['account.preferences']['types'],
  },
  'account.export': {
    methods: ["GET","HEAD"],
    pattern: '/compte/donnees',
    tokens: [[0,"compte"],[0,"donnees"]],
    types: placeholder as Registry['account.export']['types'],
  },
  'account.unlink': {
    methods: ["DELETE"],
    pattern: '/compte/echecs/:platform',
    tokens: [[0,"compte"],[0,"echecs"],[1,"platform"]],
    types: placeholder as Registry['account.unlink']['types'],
  },
  'billing.checkout': {
    methods: ["POST"],
    pattern: '/premium',
    tokens: [[0,"premium"]],
    types: placeholder as Registry['billing.checkout']['types'],
  },
  'billing.portal': {
    methods: ["POST"],
    pattern: '/premium/gerer',
    tokens: [[0,"premium"],[0,"gerer"]],
    types: placeholder as Registry['billing.portal']['types'],
  },
  'billing.invoice': {
    methods: ["GET","HEAD"],
    pattern: '/compte/factures/:id',
    tokens: [[0,"compte"],[0,"factures"],[1,"id"]],
    types: placeholder as Registry['billing.invoice']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
