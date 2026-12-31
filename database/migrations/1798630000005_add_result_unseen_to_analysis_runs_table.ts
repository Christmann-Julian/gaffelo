import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'analysis_runs'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('result_unseen').notNullable().defaultTo(false)
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('result_unseen')
    })
  }
}
