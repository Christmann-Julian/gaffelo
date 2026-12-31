import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.renameColumn('full_name', 'first_name')
    })
    this.schema.alterTable(this.tableName, (table) => {
      table.string('role', 10).notNullable().defaultTo('user').checkIn(['user', 'admin'])
      table.string('locale', 2).notNullable().defaultTo('fr').checkIn(['fr', 'en'])
      table.string('timezone', 64).notNullable().defaultTo('Europe/Paris')
      table.timestamp('email_verified_at').nullable()
      table.timestamp('terms_accepted_at').nullable()
      table.timestamp('marketing_opt_in_at').nullable()
      table.boolean('weekly_digest').notNullable().defaultTo(false)
      table.string('stripe_customer_id').nullable().unique()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumns(
        'role',
        'locale',
        'timezone',
        'email_verified_at',
        'terms_accepted_at',
        'marketing_opt_in_at',
        'weekly_digest',
        'stripe_customer_id'
      )
      table.renameColumn('first_name', 'full_name')
    })
  }
}
