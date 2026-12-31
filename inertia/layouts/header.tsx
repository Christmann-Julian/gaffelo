import './header.css'
import { useState } from 'react'
import { localPath } from '~/client'
import { useT } from '~/lib/i18n'
import Icon from '~/components/icon'
import logo from '~/assets/logo.svg'
import { usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'
import LocaleSwitch from '~/components/locale_switch'

const VISITOR = [
  { route: 'puzzles.index', path: '/puzzles', text: 'nav.puzzles' },
  { route: 'courses.index', path: '/cours', text: 'nav.courses' },
  { route: 'pricing', path: '/tarifs', text: 'nav.pricing' },
] as const

const PLAYER = [
  { route: 'today', path: '/aujourdhui', text: 'nav.today' },
  { route: 'games.index', path: '/analyse', text: 'nav.games' },
  { route: 'puzzles.index', path: '/puzzles', text: 'nav.puzzles' },
  { route: 'courses.index', path: '/cours', text: 'nav.courses' },
  { route: 'progress.show', path: '/progres', text: 'nav.progress' },
] as const

function isCurrent(url: string, path: string) {
  const [current] = url.split('?')
  return current === localPath(path) || current.startsWith(`${localPath(path)}/`)
}

function NavLinks({ items, block }: { items: typeof VISITOR | typeof PLAYER; block: string }) {
  const { t } = useT()
  const { url } = usePage()

  return items.map((item) => (
    <Link
      key={item.route}
      route={item.route}
      className={`${block}__link`}
      aria-current={isCurrent(url, item.path) ? 'page' : undefined}
    >
      {t(item.text)}
    </Link>
  ))
}

export default function Header({ bare }: { bare?: boolean }) {
  const { t } = useT()
  const { url, props } = usePage()
  const [openAt, setOpenAt] = useState<string | null>(null)
  const { user } = props
  const isOpen = openAt === url

  return (
    <header className="header">
      <div className="header__bar wrap">
        <Link href={localPath(user ? '/aujourdhui' : '/')} className="header__logo">
          <img src={logo} alt="" width="30" height="26" />
          gaffelo
        </Link>

        {!bare && (
          <nav className="header__nav" aria-label={t('nav.main')}>
            <NavLinks items={user ? PLAYER : VISITOR} block="header" />
          </nav>
        )}

        <div className={`header__side ${bare ? '' : 'header__side--wide'}`}>
          <LocaleSwitch />
          {!bare && !user && (
            <>
              <Link route="session.create" className={buttonClass('light')}>
                {t('nav.login')}
              </Link>
              <Link route="signup.create" className={buttonClass()}>
                {t('nav.signup')}
              </Link>
            </>
          )}
        </div>

        {!bare && user && (
          <Link
            route="account.show"
            className="header__account"
            aria-label={`${t('nav.account')}, ${user.name}`}
            aria-current={isCurrent(url, '/compte') ? 'page' : undefined}
          >
            {user.name}
          </Link>
        )}

        {!bare && !user && (
          <button
            type="button"
            className="header__toggle"
            aria-expanded={isOpen}
            aria-controls="menu"
            onClick={() => setOpenAt(isOpen ? null : url)}
          >
            {!isOpen && <Icon name="menu" />}
            {t(isOpen ? 'nav.close' : 'nav.menu')}
          </button>
        )}
      </div>

      {isOpen && (
        <nav id="menu" className="menu" aria-label={t('nav.main')}>
          <Link route="home" className="menu__link">
            {t('nav.home')}
          </Link>
          <NavLinks items={VISITOR} block="menu" />
          <Link route="signup.create" className={buttonClass('primary', true)}>
            {t('nav.signup')}
          </Link>
          <Link route="session.create" className={buttonClass('secondary', true)}>
            {t('nav.login')}
          </Link>
          <div className="menu__language">
            {t('nav.language')}
            <LocaleSwitch />
          </div>
        </nav>
      )}
    </header>
  )
}

export function TabBar() {
  const { t } = useT()
  return (
    <nav className="tab-bar" aria-label={t('nav.main')}>
      <NavLinks items={PLAYER} block="tab-bar" />
    </nav>
  )
}
