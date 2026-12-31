import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('user_adversaries', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE')
      table.string('adversary', 20).notNullable()
      table
        .string('status', 10)
        .notNullable()
        .defaultTo('waiting')
        .checkIn(['waiting', 'current', 'defeated'])
      table.integer('start_count').notNullable()
      table.integer('current_count').notNullable()
      table.integer('window_size').notNullable()
      table.timestamp('started_at').nullable()
      table.timestamp('defeated_at').nullable()
      table.timestamp('victory_seen_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.unique(['user_id', 'adversary'])
    })
    this.schema.raw(
      "CREATE UNIQUE INDEX user_adversaries_one_current ON user_adversaries (user_id) WHERE status = 'current'"
    )

    this.schema.createTable('gauge_snapshots', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE').index()
      table.string('adversary', 20).notNullable()
      table.integer('count').notNullable()
      table.integer('window_size').notNullable()
      table.uuid('run_id').references('analysis_runs.id').onDelete('SET NULL')
      table.timestamp('created_at').notNullable()
    })

    this.schema.createTable('puzzles', (table) => {
      table.increments('id')
      table.string('lichess_id', 10).notNullable().unique()
      table.string('fen', 100).notNullable()
      table.string('last_move', 5).notNullable()
      table.jsonb('moves').notNullable()
      table.integer('rating').notNullable().index()
      table.integer('popularity').notNullable()
      table.specificType('themes', 'text[]').notNullable()
      table.index(['themes'], 'puzzles_themes_gin', 'GIN')
    })

    this.schema.createTable('puzzle_attempts', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE').index()
      table.integer('puzzle_id').notNullable().references('puzzles.id').onDelete('CASCADE')
      table.string('context', 10).notNullable().checkIn(['free', 'survival'])
      table.boolean('success').notNullable()
      table.boolean('replay_later').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
    })

    this.schema.createTable('survival_runs', (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE').index()
      table.integer('score').notNullable().defaultTo(0)
      table.integer('current_puzzle_id').references('puzzles.id').onDelete('SET NULL')
      table.integer('current_step').notNullable().defaultTo(0)
      table.integer('failed_puzzle_id').references('puzzles.id').onDelete('SET NULL')
      table.timestamp('ended_at').nullable()
      table.timestamp('created_at').notNullable()
    })
    this.schema.raw(
      'CREATE UNIQUE INDEX survival_runs_one_active ON survival_runs (user_id) WHERE ended_at IS NULL'
    )

    this.schema.createTable('training_sessions', (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE')
      table.string('adversary', 20).notNullable()
      table.integer('step').notNullable()
      table.date('local_date').notNullable()
      table.string('status', 10).notNullable().checkIn(['active', 'finished'])
      table.integer('first_try_count').notNullable().defaultTo(0)
      table.timestamp('finished_at').nullable()
      table.timestamp('created_at').notNullable()
      table.index(['user_id', 'local_date'])
    })
    this.schema.raw(
      "CREATE UNIQUE INDEX training_sessions_one_active ON training_sessions (user_id) WHERE status = 'active'"
    )

    this.schema.createTable('session_exercises', (table) => {
      table.increments('id')
      table.uuid('session_id').notNullable().references('training_sessions.id').onDelete('CASCADE')
      table.integer('position').notNullable()
      table.integer('game_moment_id').references('game_moments.id').onDelete('SET NULL')
      table.integer('puzzle_id').references('puzzles.id').onDelete('SET NULL')
      table.string('type', 10).notNullable().checkIn(['target', 'parry', 'best'])
      table.string('fen', 100).notNullable()
      table.string('last_move', 5).nullable()
      table.jsonb('solution').notNullable()
      table.integer('step').notNullable().defaultTo(0)
      table.integer('attempts').notNullable().defaultTo(0)
      table.boolean('hint_used').notNullable().defaultTo(false)
      table.boolean('solution_seen').notNullable().defaultTo(false)
      table.boolean('first_try').notNullable().defaultTo(false)
      table.timestamp('solved_at').nullable()
      table.unique(['session_id', 'position'])
    })

    this.schema.createTable('course_progress', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE')
      table.string('course_slug', 80).notNullable()
      table.integer('current_step').notNullable().defaultTo(0)
      table.timestamp('completed_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.unique(['user_id', 'course_slug'])
    })

    this.schema.createTable('user_trophies', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE')
      table.string('trophy', 30).notNullable()
      table.timestamp('earned_at').notNullable()
      table.unique(['user_id', 'trophy'])
    })

    this.schema.createTable('subscriptions', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().unique().references('users.id').onDelete('CASCADE')
      // Null for an access offered without Stripe
      table.string('stripe_subscription_id').nullable().unique()
      table.string('status', 30).notNullable()
      table.timestamp('current_period_end').nullable()
      table.boolean('cancel_at_period_end').notNullable().defaultTo(false)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })

    this.schema.createTable('payments', (table) => {
      table.increments('id')
      // Kept for accounting once the account is deleted
      table.integer('user_id').references('users.id').onDelete('SET NULL').index()
      table.string('stripe_invoice_id').notNullable().unique()
      table.integer('amount_cents').notNullable()
      table.string('currency', 3).notNullable()
      table.string('status', 20).notNullable()
      table.timestamp('paid_at').notNullable()
    })

    this.schema.createTable('stripe_events', (table) => {
      table.string('event_id').primary()
      table.string('type', 80).notNullable()
      table.timestamp('processed_at').notNullable()
    })
  }

  async down() {
    for (const table of [
      'stripe_events',
      'payments',
      'subscriptions',
      'user_trophies',
      'course_progress',
      'session_exercises',
      'training_sessions',
      'survival_runs',
      'puzzle_attempts',
      'puzzles',
      'gauge_snapshots',
      'user_adversaries',
    ]) {
      this.schema.dropTable(table)
    }
  }
}
