import './site.css'
import type { ReactNode } from 'react'
import { useT } from '~/lib/i18n'
import AnalysisNotice from '~/components/analysis_notice'
import Flash from '~/components/flash'
import { Head, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import Header, { TabBar } from '~/layouts/header'
import Landscape, { type Weather } from '~/components/landscape'

interface Props {
  title: string
  children: ReactNode
}

export default function SiteLayout({ title, children }: Props) {
  const { t } = useT()
  const { user } = usePage().props

  return (
    <div className={`site ${user ? 'site--player' : ''}`}>
      <Head title={title} />
      <a href="#content" className="site__skip">
        {t('nav.skip')}
      </a>
      <Header />
      <div className="site__notice">
        <AnalysisNotice />
      </div>
      <main id="content" className="site__main">
        {children}
      </main>
      <footer className="footer">
        <div className="footer__inner wrap">
          <strong className="footer__logo">gaffelo</strong>
          <Link route="pricing">{t('nav.pricing')}</Link>
          <Link route="legal.notice">{t('nav.notice')}</Link>
          <Link route="legal.privacy">{t('nav.privacy')}</Link>
          <Link route="legal.terms">{t('nav.terms')}</Link>
        </div>
      </footer>
      {user && <TabBar />}
      <Flash />
    </div>
  )
}

interface BannerProps {
  title: string
  subtitle?: string
  weather?: Weather
  figure?: ReactNode
}

export function Banner({ title, subtitle, weather, figure }: BannerProps) {
  return (
    <div className="banner">
      <div className="banner__scenery">
        <Landscape weather={weather} flat light />
      </div>
      <div className="banner__inner wrap">
        <div className="banner__text">
          <h1 className="banner__title">{title}</h1>
          {subtitle && <p className="banner__subtitle">{subtitle}</p>}
        </div>
        {figure && <div className="banner__figure">{figure}</div>}
      </div>
    </div>
  )
}
