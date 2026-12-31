import './analysis_notice.css'
import { urlFor } from '~/client'
import { useT } from '~/lib/i18n'
import { usePage } from '@inertiajs/react'
import { useEffect, useState } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'

const REFRESH = 4000

export default function AnalysisNotice() {
  const { component, props } = usePage()
  const { analysis } = props

  if (!analysis || component === 'analysis/progress') return null

  return <Notice key={analysis.id} id={analysis.id} initiallyOver={analysis.over} />
}

function Notice({ id, initiallyOver }: { id: string; initiallyOver: boolean }) {
  const { t } = useT()
  const [over, setOver] = useState(initiallyOver)

  useEffect(() => {
    if (over) return

    const timer = setInterval(async () => {
      try {
        const response = await fetch(urlFor('analysis.state', { id }), {
          headers: { accept: 'application/json' },
        })
        const state = (await response.json()) as { over: boolean }
        if (state.over) setOver(true)
      } catch {
      }
    }, REFRESH)

    return () => clearInterval(timer)
  }, [id, over])

  return (
    <div className="analysis-notice" role="status">
      {over && (
        <div className="analysis-notice__card">
          <strong>{t('progressRun.over')}</strong>
          <Link route="analysis.progress" routeParams={{ id }} className={buttonClass('secondary')}>
            {t('progressRun.seeResult')}
          </Link>
        </div>
      )}
    </div>
  )
}
