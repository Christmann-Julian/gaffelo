/*
|--------------------------------------------------------------------------
| Scheduler
|--------------------------------------------------------------------------
|
| Recurring tasks, stored in the database and run by the worker.
|
*/

import app from '@adonisjs/core/services/app'
import PurgeExpiredData from '#jobs/purge_expired_data'
import SendWeeklyDigests from '#jobs/send_weekly_digests'
import SyncPremiumPlayers from '#jobs/sync_premium_players'
import ReconcileSubscriptions from '#jobs/reconcile_subscriptions'

if (!app.inTest) {
  const timezone = 'Europe/Paris'
  await SyncPremiumPlayers.schedule({}).id('sync-premium').cron('0 */6 * * *').run()
  await SendWeeklyDigests.schedule({}).id('digest').cron('0 18 * * SUN').timezone(timezone).run()
  await PurgeExpiredData.schedule({}).id('purge').cron('0 3 * * *').timezone(timezone).run()
  await ReconcileSubscriptions.schedule({})
    .id('billing')
    .cron('30 3 * * *')
    .timezone(timezone)
    .run()
}
