import type User from '#models/user'
import { withLocale } from '#services/locale_url'
import { appUrl } from '#config/app'
import mail from '@adonisjs/mail/services/main'
import i18nManager from '@adonisjs/i18n/services/main'

type Kind = 'verify_email' | 'reset_password' | 'already_registered' | 'weekly_digest'

/** Envoie un des messages de resources/lang/<langue>/emails.json, dans la langue du joueur. */
export async function sendMessage(
  user: User,
  kind: Kind,
  path: string,
  params: Record<string, string | number> = {}
) {
  const i18n = i18nManager.locale(user.locale)
  const text = (key: string) =>
    i18n.t(`emails.${kind}.${key}`, { name: user.displayName, ...params })
  const data = {
    locale: user.locale,
    title: text('title'),
    body: text('body'),
    button: text('button'),
    footer: text('footer'),
    url: new URL(withLocale(path, user.locale), appUrl).href,
  }
  await mail.send((message) => {
    message
      .to(user.email)
      .subject(text('subject'))
      .htmlView('emails/message', data)
      .text(`${data.title}\n\n${data.body}\n\n${data.button} : ${data.url}\n\n${data.footer}`)
  })
}
