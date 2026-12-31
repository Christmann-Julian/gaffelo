import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'home': { paramsTuple?: []; params?: {} }
    'pricing': { paramsTuple?: []; params?: {} }
    'legal.notice': { paramsTuple?: []; params?: {} }
    'legal.privacy': { paramsTuple?: []; params?: {} }
    'legal.terms': { paramsTuple?: []; params?: {} }
    'locale.update': { paramsTuple?: []; params?: {} }
    'analysis.store': { paramsTuple?: []; params?: {} }
    'analysis.progress': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'analysis.state': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'analysis.reveal': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'puzzles.index': { paramsTuple?: []; params?: {} }
    'puzzles.play': { paramsTuple?: []; params?: {} }
    'puzzles.answer': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'puzzles.solution': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'courses.index': { paramsTuple?: []; params?: {} }
    'billing.webhook': { paramsTuple?: []; params?: {} }
    'verify_email.confirm': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verify_email.show': { paramsTuple?: []; params?: {} }
    'verify_email.resend': { paramsTuple?: []; params?: {} }
    'signup.create': { paramsTuple?: []; params?: {} }
    'signup.store': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'password.forgot': { paramsTuple?: []; params?: {} }
    'password.send': { paramsTuple?: []; params?: {} }
    'password.edit': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'password.update': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'verify_email.update': { paramsTuple?: []; params?: {} }
    'verify_email.done': { paramsTuple?: []; params?: {} }
    'onboarding.link': { paramsTuple?: []; params?: {} }
    'today': { paramsTuple?: []; params?: {} }
    'training.store': { paramsTuple?: []; params?: {} }
    'training.limit': { paramsTuple?: []; params?: {} }
    'training.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'training.summary': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'training.answer': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'position': ParamValue} }
    'training.hint': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'position': ParamValue} }
    'training.solution': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'position': ParamValue} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.sync': { paramsTuple?: []; params?: {} }
    'games.paste': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'survival.store': { paramsTuple?: []; params?: {} }
    'survival.show': { paramsTuple?: []; params?: {} }
    'survival.answer': { paramsTuple?: []; params?: {} }
    'courses.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'courses.answer': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'progress.show': { paramsTuple?: []; params?: {} }
    'progress.face': { paramsTuple?: []; params?: {} }
    'victory.show': { paramsTuple: [ParamValue]; params: {'adversary': ParamValue} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.update': { paramsTuple?: []; params?: {} }
    'account.destroy': { paramsTuple?: []; params?: {} }
    'account.password': { paramsTuple?: []; params?: {} }
    'account.preferences': { paramsTuple?: []; params?: {} }
    'account.export': { paramsTuple?: []; params?: {} }
    'account.unlink': { paramsTuple: [ParamValue]; params: {'platform': ParamValue} }
    'billing.checkout': { paramsTuple?: []; params?: {} }
    'billing.portal': { paramsTuple?: []; params?: {} }
    'billing.invoice': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'home': { paramsTuple?: []; params?: {} }
    'pricing': { paramsTuple?: []; params?: {} }
    'legal.notice': { paramsTuple?: []; params?: {} }
    'legal.privacy': { paramsTuple?: []; params?: {} }
    'legal.terms': { paramsTuple?: []; params?: {} }
    'analysis.progress': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'analysis.state': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'analysis.reveal': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'puzzles.index': { paramsTuple?: []; params?: {} }
    'puzzles.play': { paramsTuple?: []; params?: {} }
    'courses.index': { paramsTuple?: []; params?: {} }
    'verify_email.confirm': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verify_email.show': { paramsTuple?: []; params?: {} }
    'signup.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'password.forgot': { paramsTuple?: []; params?: {} }
    'password.edit': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verify_email.done': { paramsTuple?: []; params?: {} }
    'onboarding.link': { paramsTuple?: []; params?: {} }
    'today': { paramsTuple?: []; params?: {} }
    'training.limit': { paramsTuple?: []; params?: {} }
    'training.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'training.summary': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'survival.show': { paramsTuple?: []; params?: {} }
    'courses.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'progress.show': { paramsTuple?: []; params?: {} }
    'victory.show': { paramsTuple: [ParamValue]; params: {'adversary': ParamValue} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.export': { paramsTuple?: []; params?: {} }
    'billing.invoice': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'home': { paramsTuple?: []; params?: {} }
    'pricing': { paramsTuple?: []; params?: {} }
    'legal.notice': { paramsTuple?: []; params?: {} }
    'legal.privacy': { paramsTuple?: []; params?: {} }
    'legal.terms': { paramsTuple?: []; params?: {} }
    'analysis.progress': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'analysis.state': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'analysis.reveal': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'puzzles.index': { paramsTuple?: []; params?: {} }
    'puzzles.play': { paramsTuple?: []; params?: {} }
    'courses.index': { paramsTuple?: []; params?: {} }
    'verify_email.confirm': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verify_email.show': { paramsTuple?: []; params?: {} }
    'signup.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'password.forgot': { paramsTuple?: []; params?: {} }
    'password.edit': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verify_email.done': { paramsTuple?: []; params?: {} }
    'onboarding.link': { paramsTuple?: []; params?: {} }
    'today': { paramsTuple?: []; params?: {} }
    'training.limit': { paramsTuple?: []; params?: {} }
    'training.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'training.summary': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'survival.show': { paramsTuple?: []; params?: {} }
    'courses.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'progress.show': { paramsTuple?: []; params?: {} }
    'victory.show': { paramsTuple: [ParamValue]; params: {'adversary': ParamValue} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.export': { paramsTuple?: []; params?: {} }
    'billing.invoice': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'locale.update': { paramsTuple?: []; params?: {} }
    'analysis.store': { paramsTuple?: []; params?: {} }
    'puzzles.answer': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'puzzles.solution': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'billing.webhook': { paramsTuple?: []; params?: {} }
    'verify_email.resend': { paramsTuple?: []; params?: {} }
    'signup.store': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'password.send': { paramsTuple?: []; params?: {} }
    'password.update': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'training.store': { paramsTuple?: []; params?: {} }
    'training.answer': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'position': ParamValue} }
    'training.hint': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'position': ParamValue} }
    'training.solution': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'position': ParamValue} }
    'games.sync': { paramsTuple?: []; params?: {} }
    'games.paste': { paramsTuple?: []; params?: {} }
    'survival.store': { paramsTuple?: []; params?: {} }
    'survival.answer': { paramsTuple?: []; params?: {} }
    'courses.answer': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'progress.face': { paramsTuple?: []; params?: {} }
    'billing.checkout': { paramsTuple?: []; params?: {} }
    'billing.portal': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'verify_email.update': { paramsTuple?: []; params?: {} }
    'account.update': { paramsTuple?: []; params?: {} }
    'account.password': { paramsTuple?: []; params?: {} }
    'account.preferences': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'account.destroy': { paramsTuple?: []; params?: {} }
    'account.unlink': { paramsTuple: [ParamValue]; params: {'platform': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}