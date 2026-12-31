import './today.css'
import { useT } from '~/lib/i18n'
import Card from '~/components/card'
import Gauge from '~/components/gauge'
import SiteLayout from '~/layouts/site'
import SceneLayout from '~/layouts/scene'
import { Link } from '@adonisjs/inertia/react'
import { openingFamily } from '~/lib/openings'
import { buttonClass } from '~/components/button'
import AdversaryPath from '~/components/adversary_path'
import type { AdversaryName } from '~/components/adversary'

interface Props {
  state: 'path' | 'analyzing' | 'calm' | 'link'
  runId: string | null
  opponent: {
    adversary: AdversaryName
    start: number | null
    count: number
    total: number
    defeated: boolean
  } | null
  step: number
  hasActiveSession: boolean
  limitReached: boolean
  canChoose: boolean
  week: { done: number; goal: number }
  detours: { adversary: AdversaryName; count: number; total: number }[]
  opening: { name: string; losses: number; total: number } | null
}

export default function Today(props: Props) {
  const { t, locale } = useT()
  const { state, runId, opponent, step, week, detours, opening } = props

  if (!opponent) return <NoOpponent state={state} runId={runId} />

  const { adversary, start, count, total, defeated } = opponent
  const name = t(`adversary.${adversary}.name`)
  const situation = defeated
    ? t('today.maintenance')
    : start && start > count
      ? t('today.was', { start, count })
      : t('today.is', { count, total })

  return (
    <SiteLayout title={t('nav.today')}>
      <section className="today">
        <AdversaryPath
          adversary={adversary}
          step={step}
          label={t('today.path', { step: step + 1 })}
        />
        <div className="today__overlay wrap">
          <div className="today__card">
            <h1>{defeated ? t(`adversary.${adversary}.defeated`) : t('today.blocks', { name })}</h1>
            <p>
              {!defeated && t(`adversary.${adversary}.often`)} {situation}
            </p>
            <Gauge start={start} count={count} total={total} />
            <div className="today__links">
              {count > 0 && (
                <Link route="games.index" qs={{ filter: adversary }} className="link">
                  {t('gauge.seeGames', { count })}
                </Link>
              )}
              <Link route={props.canChoose ? 'progress.show' : 'pricing'} className="link">
                {t('today.change')}
              </Link>
            </div>
            {props.limitReached ? (
              <Link route="training.limit" className={buttonClass('secondary', true)}>
                {t('today.done')}
              </Link>
            ) : (
              <Link route="training.store" as="button" className={buttonClass('primary', true)}>
                {t(props.hasActiveSession ? 'today.resume' : 'today.begin')}
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="today__detours wrap">
        <div className="today__heading">
          <h2>{t('today.detours')}</h2>
          <strong className="small">
            {t('today.week', { count: week.done, goal: week.goal })}
          </strong>
        </div>
        {!detours.length && !opening && <p>{t('today.noDetour')}</p>}
        <div className="today__grid">
          {detours.map((detour, index) => (
            <Card key={detour.adversary} tone={index ? 'lavender' : 'butter'}>
              <h3>{t(`adversary.${detour.adversary}.topic`)}</h3>
              <p className="small">{t('today.detour', detour)}</p>
              <Link route="games.index" qs={{ filter: detour.adversary }} className="link">
                {t('today.seeGames')}
              </Link>
            </Card>
          ))}
          {opening && (
            <Card tone="peach">
              <h3>{openingFamily(opening.name, locale)}</h3>
              <p className="small">
                {t('today.opening', { count: opening.losses, total: opening.total })}
              </p>
              <Link route="games.index" qs={{ opening: opening.name }} className="link">
                {t('today.seeGames')}
              </Link>
            </Card>
          )}
        </div>
      </section>
    </SiteLayout>
  )
}

function NoOpponent({ state, runId }: Pick<Props, 'state' | 'runId'>) {
  const { t } = useT()

  if (state === 'calm') {
    return (
      <SceneLayout title={t('nav.today')} pose="cheering" weather="meadow" withNav>
        <h1>{t('reveal.calm')}</h1>
        <p>{t('reveal.calmText', { total: 20 })}</p>
        <Link route="puzzles.play" className={buttonClass('primary', true)}>
          {t('reveal.calmPuzzles')}
        </Link>
      </SceneLayout>
    )
  }

  if (state === 'analyzing' && runId) {
    return (
      <SceneLayout title={t('nav.today')} pose="thinking" withNav>
        <h1>{t('progressRun.title')}</h1>
        <p>{t('progressRun.text')}</p>
        <Link
          route="analysis.progress"
          routeParams={{ id: runId }}
          className={buttonClass('primary', true)}
        >
          {t('today.follow')}
        </Link>
      </SceneLayout>
    )
  }

  return (
    <SceneLayout title={t('nav.today')} pose="welcome" withNav>
      <h1>{t('today.linkTitle')}</h1>
      <p>{t('today.linkText')}</p>
      <Link route="onboarding.link" className={buttonClass('primary', true)}>
        {t('auth.linkGames')}
      </Link>
      <div className="focus__actions">
        <Link route="puzzles.index" className={buttonClass('secondary')}>
          {t('nav.puzzles')}
        </Link>
        <Link route="courses.index" className={buttonClass('secondary')}>
          {t('nav.courses')}
        </Link>
      </div>
    </SceneLayout>
  )
}
