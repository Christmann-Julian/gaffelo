import env from '#start/env'
import { defineConfig, transports } from '@adonisjs/mail'

const user = env.get('SMTP_USERNAME')
const pass = env.get('SMTP_PASSWORD')

const mailConfig = defineConfig({
  default: 'smtp',
  from: { address: env.get('MAIL_FROM_ADDRESS'), name: 'Gaffelo' },
  mailers: {
    smtp: transports.smtp({
      host: env.get('SMTP_HOST'),
      port: env.get('SMTP_PORT'),
      ...(user && pass ? { auth: { type: 'login' as const, user, pass } } : {}),
    }),
  },
})

export default mailConfig

declare module '@adonisjs/mail/types' {
  export interface MailersList extends InferMailers<typeof mailConfig> {}
}
