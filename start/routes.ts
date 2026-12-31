/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| Addresses are in French, route names in English.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

router.where('id', router.matchers.uuid())

// Open to everyone
router.get('/', [controllers.Pages, 'home']).as('home')
router.get('/tarifs', [controllers.Pages, 'pricing']).as('pricing')
router.get('/mentions-legales', [controllers.Pages, 'legal']).as('legal.notice')
router.get('/confidentialite', [controllers.Pages, 'legal']).as('legal.privacy')
router.get('/conditions', [controllers.Pages, 'legal']).as('legal.terms')
router.post('/langue', [controllers.Pages, 'locale']).as('locale.update')

router.post('/analyser', [controllers.AnalysisRuns, 'store']).as('analysis.store')
router.get('/analyse-en-cours/:id', [controllers.AnalysisRuns, 'progress']).as('analysis.progress')
router.get('/analyse-en-cours/:id/etat', [controllers.AnalysisRuns, 'state']).as('analysis.state')
router.get('/revelation/:id', [controllers.AnalysisRuns, 'reveal']).as('analysis.reveal')

router.get('/puzzles', [controllers.Puzzles, 'index']).as('puzzles.index')
router.get('/puzzles/serie', [controllers.Puzzles, 'play']).as('puzzles.play')
router
  .group(() => {
    router.post('/puzzles/:id/reponse', [controllers.Puzzles, 'answer']).as('puzzles.answer')
    router.post('/puzzles/:id/solution', [controllers.Puzzles, 'solution']).as('puzzles.solution')
  })
  .where('id', router.matchers.number())

router.get('/cours', [controllers.Courses, 'index']).as('courses.index')

router.post('/stripe/webhook', [controllers.Billing, 'webhook']).as('billing.webhook')

// The link of the email works on any device
router
  .get('/verifier-email/:token', [controllers.VerifyEmail, 'confirm'])
  .as('verify_email.confirm')
router.get('/verifier-email', [controllers.VerifyEmail, 'show']).as('verify_email.show')
router.post('/verifier-email', [controllers.VerifyEmail, 'resend']).as('verify_email.resend')

router
  .group(() => {
    router.get('/inscription', [controllers.Signup, 'create']).as('signup.create')
    router.post('/inscription', [controllers.Signup, 'store']).as('signup.store')
    router.get('/connexion', [controllers.Session, 'create']).as('session.create')
    router.post('/connexion', [controllers.Session, 'store']).as('session.store')
    router.get('/mot-de-passe-oublie', [controllers.Password, 'forgot']).as('password.forgot')
    router.post('/mot-de-passe-oublie', [controllers.Password, 'send']).as('password.send')
    router.get('/nouveau-mot-de-passe/:token', [controllers.Password, 'edit']).as('password.edit')
    router
      .post('/nouveau-mot-de-passe/:token', [controllers.Password, 'update'])
      .as('password.update')
  })
  .use(middleware.guest())

// Account, even if the email is not confirmed yet
router
  .group(() => {
    router.post('/deconnexion', [controllers.Session, 'destroy']).as('session.destroy')
    router.put('/verifier-email', [controllers.VerifyEmail, 'update']).as('verify_email.update')
  })
  .use(middleware.auth())

// Account with a confirmed email
router
  .group(() => {
    router.get('/email-verifie', [controllers.VerifyEmail, 'done']).as('verify_email.done')
    router.get('/relier-mes-parties', [controllers.Onboarding, 'link']).as('onboarding.link')
    router.get('/aujourdhui', [controllers.Today, 'show']).as('today')

    router.post('/seance', [controllers.Training, 'store']).as('training.store')
    router.get('/seance/limite', [controllers.Training, 'limit']).as('training.limit')
    router.get('/seance/:id', [controllers.Training, 'show']).as('training.show')
    router.get('/seance/:id/bilan', [controllers.Training, 'summary']).as('training.summary')
    router
      .group(() => {
        router.post('/reponse', [controllers.Training, 'answer']).as('answer')
        router.post('/indice', [controllers.Training, 'hint']).as('hint')
        router.post('/solution', [controllers.Training, 'solution']).as('solution')
      })
      .prefix('/seance/:id/exercice/:position')
      .where('position', router.matchers.number())
      .as('training')

    router.get('/analyse', [controllers.Games, 'index']).as('games.index')
    router.post('/analyse/synchroniser', [controllers.Games, 'sync']).as('games.sync')
    router.post('/analyse/pgn', [controllers.Games, 'paste']).as('games.paste')
    router.get('/analyse/:id', [controllers.Games, 'show']).as('games.show')

    router.post('/puzzles/match-a-mort', [controllers.Survival, 'store']).as('survival.store')
    router.get('/puzzles/match-a-mort', [controllers.Survival, 'show']).as('survival.show')
    router
      .post('/puzzles/match-a-mort/reponse', [controllers.Survival, 'answer'])
      .as('survival.answer')

    router.get('/cours/:slug', [controllers.Courses, 'show']).as('courses.show')
    router.post('/cours/:slug/reponse', [controllers.Courses, 'answer']).as('courses.answer')

    router.get('/progres', [controllers.Progress, 'show']).as('progress.show')
    router.post('/adversaire', [controllers.Progress, 'face']).as('progress.face')
    router.get('/victoire/:adversary', [controllers.Progress, 'victory']).as('victory.show')

    router.get('/compte', [controllers.Account, 'show']).as('account.show')
    router.put('/compte', [controllers.Account, 'update']).as('account.update')
    router.delete('/compte', [controllers.Account, 'destroy']).as('account.destroy')
    router.put('/compte/mot-de-passe', [controllers.Account, 'password']).as('account.password')
    router
      .put('/compte/preferences', [controllers.Account, 'preferences'])
      .as('account.preferences')
    router.get('/compte/donnees', [controllers.Account, 'export']).as('account.export')
    router.delete('/compte/echecs/:platform', [controllers.Account, 'unlink']).as('account.unlink')

    router.post('/premium', [controllers.Billing, 'checkout']).as('billing.checkout')
    router.post('/premium/gerer', [controllers.Billing, 'portal']).as('billing.portal')
    router
      .get('/compte/factures/:id', [controllers.Billing, 'invoice'])
      .where('id', router.matchers.number())
      .as('billing.invoice')
  })
  .use([middleware.auth(), middleware.verified()])
