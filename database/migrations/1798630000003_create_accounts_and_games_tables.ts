import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('auth_tokens', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE').index()
      table.string('type', 20).notNullable().checkIn(['verify_email', 'reset_password'])
      table.string('token_hash', 64).notNullable().unique()
      table.timestamp('expires_at').notNullable()
      table.timestamp('used_at').nullable()
      table.timestamp('created_at').notNullable()
    })

    this.schema.createTable('chess_profiles', (table) => {
      table.increments('id')
      table.string('platform', 10).notNullable().checkIn(['lichess', 'chess_com'])
      table.string('username', 60).notNullable()
      table.integer('rating').nullable()
      table.timestamp('last_synced_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
    this.schema.raw(
      'CREATE UNIQUE INDEX chess_profiles_platform_username ON chess_profiles (platform, lower(username))'
    )

    this.schema.createTable('user_chess_profiles', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE')
      table
        .integer('chess_profile_id')
        .notNullable()
        .references('chess_profiles.id')
        .onDelete('CASCADE')
      table.string('platform', 10).notNullable()
      table.timestamp('created_at').notNullable()
      table.unique(['user_id', 'platform'])
    })

    this.schema.createTable('games', (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table.integer('chess_profile_id').references('chess_profiles.id').onDelete('CASCADE')
      table.integer('owner_user_id').references('users.id').onDelete('CASCADE')
      table.string('external_id', 60).nullable()
      table.string('color', 5).notNullable().checkIn(['white', 'black'])
      table.string('opponent_name', 80).notNullable()
      table.string('result', 4).notNullable().checkIn(['win', 'loss', 'draw'])
      table.string('time_class', 20).nullable()
      table.string('eco', 3).nullable()
      table.string('opening_name', 160).nullable()
      table.jsonb('moves').notNullable()
      table.jsonb('platform_evals').nullable()
      table.timestamp('played_at').notNullable()
      table
        .string('analysis_status', 10)
        .notNullable()
        .defaultTo('pending')
        .checkIn(['pending', 'done', 'failed'])
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.unique(['chess_profile_id', 'external_id'])
      table.index(['chess_profile_id', 'played_at'])
      table.check('(chess_profile_id IS NULL) <> (owner_user_id IS NULL)')
    })

    this.schema.createTable('game_analyses', (table) => {
      table.increments('id')
      table.uuid('game_id').notNullable().unique().references('games.id').onDelete('CASCADE')
      table.jsonb('evaluations').notNullable()
      table.string('engine_version', 60).notNullable()
      table.integer('detector_version').notNullable()
      table.integer('error_count').notNullable()
      table.timestamp('analyzed_at').notNullable()
    })

    this.schema.createTable('game_moments', (table) => {
      table.increments('id')
      table.uuid('game_id').notNullable().references('games.id').onDelete('CASCADE').index()
      table.integer('ply').notNullable()
      table.string('kind', 10).notNullable().checkIn(['missed', 'parried'])
      table.string('adversary', 20).nullable()
      table.string('fen', 100).notNullable()
      table.string('last_move', 5).nullable()
      table.string('played_move', 5).notNullable()
      table.string('best_move', 5).notNullable()
      table.string('refutation', 5).nullable()
      table.jsonb('good_moves').notNullable()
      table.float('win_before', 8).notNullable()
      table.float('win_after', 8).notNullable()
      table.unique(['game_id', 'ply', 'kind'])
    })

    this.schema.createTable('user_games', (table) => {
      table.increments('id')
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE')
      table.uuid('game_id').notNullable().references('games.id').onDelete('CASCADE')
      table.string('source', 10).notNullable().checkIn(['signup', 'monthly', 'premium', 'pgn'])
      table.timestamp('granted_at').notNullable()
      table.unique(['user_id', 'game_id'])
    })

    this.schema.createTable('analysis_runs', (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table.integer('user_id').references('users.id').onDelete('CASCADE').index()
      table.string('guest_token_hash', 64).nullable()
      table.integer('chess_profile_id').references('chess_profiles.id').onDelete('CASCADE')
      table.string('status', 10).notNullable().checkIn(['importing', 'analyzing', 'done', 'failed'])
      table.jsonb('game_ids').notNullable()
      table.string('main_adversary', 20).nullable()
      table.string('error_code', 30).nullable()
      table.timestamp('expires_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.index('status')
    })
  }

  async down() {
    for (const table of [
      'analysis_runs',
      'user_games',
      'game_moments',
      'game_analyses',
      'games',
      'user_chess_profiles',
      'chess_profiles',
      'auth_tokens',
    ]) {
      this.schema.dropTable(table)
    }
  }
}
