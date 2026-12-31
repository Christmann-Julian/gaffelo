/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractRawResponse, ExtractResponse, Method, PathWithRegistry, PatternsByMethod, RouteWithRegistry } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'
import type { routes } from './index.ts'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'home': {
    methods: ["GET","HEAD"]
    pattern: '/'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['home']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['home']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['home']>>>
    }
  }
  'pricing': {
    methods: ["GET","HEAD"]
    pattern: '/tarifs'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['pricing']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['pricing']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['pricing']>>>
    }
  }
  'legal.notice': {
    methods: ["GET","HEAD"]
    pattern: '/mentions-legales'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
    }
  }
  'legal.privacy': {
    methods: ["GET","HEAD"]
    pattern: '/confidentialite'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
    }
  }
  'legal.terms': {
    methods: ["GET","HEAD"]
    pattern: '/conditions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['legal']>>>
    }
  }
  'locale.update': {
    methods: ["POST"]
    pattern: '/langue'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').localeValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').localeValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['locale']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['locale']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/pages_controller').default['locale']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'analysis.store': {
    methods: ["POST"]
    pattern: '/analyser'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/chess').profileLinkValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/chess').profileLinkValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'analysis.progress': {
    methods: ["GET","HEAD"]
    pattern: '/analyse-en-cours/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['progress']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['progress']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['progress']>>>
    }
  }
  'analysis.state': {
    methods: ["GET","HEAD"]
    pattern: '/analyse-en-cours/:id/etat'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['state']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['state']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['state']>>>
    }
  }
  'analysis.reveal': {
    methods: ["GET","HEAD"]
    pattern: '/revelation/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['reveal']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['reveal']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/analysis_runs_controller').default['reveal']>>>
    }
  }
  'puzzles.index': {
    methods: ["GET","HEAD"]
    pattern: '/puzzles'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['index']>>>
    }
  }
  'puzzles.play': {
    methods: ["GET","HEAD"]
    pattern: '/puzzles/serie'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/chess').puzzleFilterValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['play']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['play']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['play']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'puzzles.answer': {
    methods: ["POST"]
    pattern: '/puzzles/:id/reponse'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/chess').answerValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/chess').answerValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['answer']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['answer']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['answer']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'puzzles.solution': {
    methods: ["POST"]
    pattern: '/puzzles/:id/solution'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['solution']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['solution']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/puzzles_controller').default['solution']>>>
    }
  }
  'courses.index': {
    methods: ["GET","HEAD"]
    pattern: '/cours'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['index']>>>
    }
  }
  'billing.webhook': {
    methods: ["POST"]
    pattern: '/stripe/webhook'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['webhook']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['webhook']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['webhook']>>>
    }
  }
  'verify_email.confirm': {
    methods: ["GET","HEAD"]
    pattern: '/verifier-email/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['confirm']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['confirm']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['confirm']>>>
    }
  }
  'verify_email.show': {
    methods: ["GET","HEAD"]
    pattern: '/verifier-email'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['show']>>>
    }
  }
  'verify_email.resend': {
    methods: ["POST"]
    pattern: '/verifier-email'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['resend']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['resend']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['resend']>>>
    }
  }
  'signup.create': {
    methods: ["GET","HEAD"]
    pattern: '/inscription'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/signup_controller').default['create']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/signup_controller').default['create']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/signup_controller').default['create']>>>
    }
  }
  'signup.store': {
    methods: ["POST"]
    pattern: '/inscription'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').signupValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').signupValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/signup_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/signup_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/signup_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'session.create': {
    methods: ["GET","HEAD"]
    pattern: '/connexion'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/session_controller').default['create']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/session_controller').default['create']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/session_controller').default['create']>>>
    }
  }
  'session.store': {
    methods: ["POST"]
    pattern: '/connexion'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').loginValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').loginValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/session_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/session_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/session_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'password.forgot': {
    methods: ["GET","HEAD"]
    pattern: '/mot-de-passe-oublie'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/password_controller').default['forgot']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/password_controller').default['forgot']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/password_controller').default['forgot']>>>
    }
  }
  'password.send': {
    methods: ["POST"]
    pattern: '/mot-de-passe-oublie'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').emailValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').emailValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/password_controller').default['send']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/password_controller').default['send']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/password_controller').default['send']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'password.edit': {
    methods: ["GET","HEAD"]
    pattern: '/nouveau-mot-de-passe/:token'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/password_controller').default['edit']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/password_controller').default['edit']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/password_controller').default['edit']>>>
    }
  }
  'password.update': {
    methods: ["POST"]
    pattern: '/nouveau-mot-de-passe/:token'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').resetPasswordValidator)>>
      paramsTuple: [ParamValue]
      params: { token: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/user').resetPasswordValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/password_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/password_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/password_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'session.destroy': {
    methods: ["POST"]
    pattern: '/deconnexion'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/session_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/session_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/session_controller').default['destroy']>>>
    }
  }
  'verify_email.update': {
    methods: ["PUT"]
    pattern: '/verifier-email'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').emailValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').emailValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'verify_email.done': {
    methods: ["GET","HEAD"]
    pattern: '/email-verifie'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['done']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['done']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/verify_email_controller').default['done']>>>
    }
  }
  'onboarding.link': {
    methods: ["GET","HEAD"]
    pattern: '/relier-mes-parties'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/onboarding_controller').default['link']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/onboarding_controller').default['link']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/onboarding_controller').default['link']>>>
    }
  }
  'today': {
    methods: ["GET","HEAD"]
    pattern: '/aujourdhui'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/today_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/today_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/today_controller').default['show']>>>
    }
  }
  'training.store': {
    methods: ["POST"]
    pattern: '/seance'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/training_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/training_controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/training_controller').default['store']>>>
    }
  }
  'training.limit': {
    methods: ["GET","HEAD"]
    pattern: '/seance/limite'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/training_controller').default['limit']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/training_controller').default['limit']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/training_controller').default['limit']>>>
    }
  }
  'training.show': {
    methods: ["GET","HEAD"]
    pattern: '/seance/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/training_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/training_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/training_controller').default['show']>>>
    }
  }
  'training.summary': {
    methods: ["GET","HEAD"]
    pattern: '/seance/:id/bilan'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/training_controller').default['summary']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/training_controller').default['summary']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/training_controller').default['summary']>>>
    }
  }
  'training.answer': {
    methods: ["POST"]
    pattern: '/seance/:id/exercice/:position/reponse'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/chess').answerValidator)>>
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; position: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/chess').answerValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/training_controller').default['answer']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/training_controller').default['answer']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/training_controller').default['answer']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'training.hint': {
    methods: ["POST"]
    pattern: '/seance/:id/exercice/:position/indice'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; position: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/training_controller').default['hint']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/training_controller').default['hint']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/training_controller').default['hint']>>>
    }
  }
  'training.solution': {
    methods: ["POST"]
    pattern: '/seance/:id/exercice/:position/solution'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; position: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/training_controller').default['solution']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/training_controller').default['solution']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/training_controller').default['solution']>>>
    }
  }
  'games.index': {
    methods: ["GET","HEAD"]
    pattern: '/analyse'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/chess').gamesFilterValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'games.sync': {
    methods: ["POST"]
    pattern: '/analyse/synchroniser'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['sync']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['sync']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['sync']>>>
    }
  }
  'games.paste': {
    methods: ["POST"]
    pattern: '/analyse/pgn'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/chess').pgnValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/chess').pgnValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['paste']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['paste']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['paste']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'games.show': {
    methods: ["GET","HEAD"]
    pattern: '/analyse/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
    }
  }
  'survival.store': {
    methods: ["POST"]
    pattern: '/puzzles/match-a-mort'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['store']>>>
    }
  }
  'survival.show': {
    methods: ["GET","HEAD"]
    pattern: '/puzzles/match-a-mort'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['show']>>>
    }
  }
  'survival.answer': {
    methods: ["POST"]
    pattern: '/puzzles/match-a-mort/reponse'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/chess').answerValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/chess').answerValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['answer']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['answer']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/survival_controller').default['answer']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'courses.show': {
    methods: ["GET","HEAD"]
    pattern: '/cours/:slug'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['show']>>>
    }
  }
  'courses.answer': {
    methods: ["POST"]
    pattern: '/cours/:slug/reponse'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['answer']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['answer']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/courses_controller').default['answer']>>>
    }
  }
  'progress.show': {
    methods: ["GET","HEAD"]
    pattern: '/progres'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['show']>>>
    }
  }
  'progress.face': {
    methods: ["POST"]
    pattern: '/adversaire'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/chess').adversaryValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/chess').adversaryValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['face']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['face']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['face']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'victory.show': {
    methods: ["GET","HEAD"]
    pattern: '/victoire/:adversary'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { adversary: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['victory']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['victory']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/progress_controller').default['victory']>>>
    }
  }
  'account.show': {
    methods: ["GET","HEAD"]
    pattern: '/compte'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/account_controller').default['show']>>>
    }
  }
  'account.update': {
    methods: ["PUT"]
    pattern: '/compte'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').profileValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').profileValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/account_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.destroy': {
    methods: ["DELETE"]
    pattern: '/compte'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').deleteAccountValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').deleteAccountValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_controller').default['destroy']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/account_controller').default['destroy']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.password': {
    methods: ["PUT"]
    pattern: '/compte/mot-de-passe'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').changePasswordValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').changePasswordValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_controller').default['password']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_controller').default['password']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/account_controller').default['password']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.preferences': {
    methods: ["PUT"]
    pattern: '/compte/preferences'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').preferencesValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').preferencesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_controller').default['preferences']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_controller').default['preferences']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/account_controller').default['preferences']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.export': {
    methods: ["GET","HEAD"]
    pattern: '/compte/donnees'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_controller').default['export']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_controller').default['export']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/account_controller').default['export']>>>
    }
  }
  'account.unlink': {
    methods: ["DELETE"]
    pattern: '/compte/echecs/:platform'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { platform: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/account_controller').default['unlink']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/account_controller').default['unlink']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/account_controller').default['unlink']>>>
    }
  }
  'billing.checkout': {
    methods: ["POST"]
    pattern: '/premium'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['checkout']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['checkout']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['checkout']>>>
    }
  }
  'billing.portal': {
    methods: ["POST"]
    pattern: '/premium/gerer'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['portal']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['portal']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['portal']>>>
    }
  }
  'billing.invoice': {
    methods: ["GET","HEAD"]
    pattern: '/compte/factures/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['invoice']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['invoice']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/billing_controller').default['invoice']>>>
    }
  }
}

export namespace Route {
  export type Request<Name extends keyof typeof routes> = RouteWithRegistry.Request<typeof routes, Name>
  export type Response<Name extends keyof typeof routes> = RouteWithRegistry.Response<typeof routes, Name>
  export type Params<Name extends keyof typeof routes> = RouteWithRegistry.Params<typeof routes, Name>
  export type Body<Name extends keyof typeof routes> = RouteWithRegistry.Body<typeof routes, Name>
  export type Query<Name extends keyof typeof routes> = RouteWithRegistry.Query<typeof routes, Name>
  export type Error<Name extends keyof typeof routes> = RouteWithRegistry.Error<typeof routes, Name>
}

export namespace Path {
  export type Request<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Request<typeof routes, M, P>
  export type Response<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Response<typeof routes, M, P>
  export type Params<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Params<typeof routes, M, P>
  export type Body<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Body<typeof routes, M, P>
  export type Query<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Query<typeof routes, M, P>
  export type Error<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Error<typeof routes, M, P>
}
