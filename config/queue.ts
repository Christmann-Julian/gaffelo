import env from '#start/env'
import { defineConfig, drivers } from '@adonisjs/queue'

export default defineConfig({
  default: env.get('QUEUE_DRIVER'),

  adapters: {
    database: drivers.database(),
    sync: drivers.sync(),
  },

  worker: {
    concurrency: env.get('ENGINE_PROCESSES'),
    idleDelay: '1s',
  },

  locations: ['./app/jobs/**/*.{ts,js}'],
})
