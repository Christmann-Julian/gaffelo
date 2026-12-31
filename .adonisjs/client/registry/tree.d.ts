/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  home: typeof routes['home']
  pricing: typeof routes['pricing']
  legal: {
    notice: typeof routes['legal.notice']
    privacy: typeof routes['legal.privacy']
    terms: typeof routes['legal.terms']
  }
  locale: {
    update: typeof routes['locale.update']
  }
  analysis: {
    store: typeof routes['analysis.store']
    progress: typeof routes['analysis.progress']
    state: typeof routes['analysis.state']
    reveal: typeof routes['analysis.reveal']
  }
  puzzles: {
    index: typeof routes['puzzles.index']
    play: typeof routes['puzzles.play']
    answer: typeof routes['puzzles.answer']
    solution: typeof routes['puzzles.solution']
  }
  courses: {
    index: typeof routes['courses.index']
    show: typeof routes['courses.show']
    answer: typeof routes['courses.answer']
  }
  billing: {
    webhook: typeof routes['billing.webhook']
    checkout: typeof routes['billing.checkout']
    portal: typeof routes['billing.portal']
    invoice: typeof routes['billing.invoice']
  }
  verifyEmail: {
    confirm: typeof routes['verify_email.confirm']
    show: typeof routes['verify_email.show']
    resend: typeof routes['verify_email.resend']
    update: typeof routes['verify_email.update']
    done: typeof routes['verify_email.done']
  }
  signup: {
    create: typeof routes['signup.create']
    store: typeof routes['signup.store']
  }
  session: {
    create: typeof routes['session.create']
    store: typeof routes['session.store']
    destroy: typeof routes['session.destroy']
  }
  password: {
    forgot: typeof routes['password.forgot']
    send: typeof routes['password.send']
    edit: typeof routes['password.edit']
    update: typeof routes['password.update']
  }
  onboarding: {
    link: typeof routes['onboarding.link']
  }
  today: typeof routes['today']
  training: {
    store: typeof routes['training.store']
    limit: typeof routes['training.limit']
    show: typeof routes['training.show']
    summary: typeof routes['training.summary']
    answer: typeof routes['training.answer']
    hint: typeof routes['training.hint']
    solution: typeof routes['training.solution']
  }
  games: {
    index: typeof routes['games.index']
    sync: typeof routes['games.sync']
    paste: typeof routes['games.paste']
    show: typeof routes['games.show']
  }
  survival: {
    store: typeof routes['survival.store']
    show: typeof routes['survival.show']
    answer: typeof routes['survival.answer']
  }
  progress: {
    show: typeof routes['progress.show']
    face: typeof routes['progress.face']
  }
  victory: {
    show: typeof routes['victory.show']
  }
  account: {
    show: typeof routes['account.show']
    update: typeof routes['account.update']
    destroy: typeof routes['account.destroy']
    password: typeof routes['account.password']
    preferences: typeof routes['account.preferences']
    export: typeof routes['account.export']
    unlink: typeof routes['account.unlink']
  }
}
