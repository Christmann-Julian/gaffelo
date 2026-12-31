import './locale_switch.css'
import { useT } from '~/lib/i18n'
import { Form } from '@adonisjs/inertia/react'

const LOCALES = ['fr', 'en'] as const

export default function LocaleSwitch() {
  const { t, locale } = useT()

  return (
    <div className="locale-switch" role="group" aria-label={t('nav.language')}>
      {LOCALES.map((item) => (
        <Form key={item} route="locale.update">
          <input type="hidden" name="locale" value={item} />
          <button
            className="locale-switch__option"
            type="submit"
            lang={item}
            aria-pressed={item === locale}
          >
            {item.toUpperCase()}
          </button>
        </Form>
      ))}
    </div>
  )
}
