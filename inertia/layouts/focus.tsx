import './focus.css'
import type { ReactNode } from 'react'
import { localPath } from '~/client'
import { useT } from '~/lib/i18n'
import AnalysisNotice from '~/components/analysis_notice'
import Flash from '~/components/flash'
import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import StepBar, { type Step } from '~/components/step_bar'

interface Props {
  title: string
  quitTo: string
  steps?: Step[]
  label?: string
  tone?: 'day' | 'night'
  board: ReactNode
  children: ReactNode
}

export default function FocusLayout(props: Props) {
  const { title, quitTo, steps, label, tone = 'day', board, children } = props
  const { t } = useT()

  return (
    <div className={`focus focus--${tone}`}>
      <Head title={title} />
      <header className="focus__bar">
        <Link href={localPath(quitTo)} className="focus__quit">
          {t('nav.quit')}
        </Link>
        {steps ? <StepBar steps={steps} /> : <strong className="focus__title">{title}</strong>}
        {label && <p className={`focus__label ${steps ? '' : 'focus__label--short'}`}>{label}</p>}
      </header>
      <main className="focus__inner">
        <div className="focus__board">{board}</div>
        <section className="focus__panel" aria-live="polite">
          <AnalysisNotice />
          {children}
        </section>
      </main>
      <Flash />
    </div>
  )
}
