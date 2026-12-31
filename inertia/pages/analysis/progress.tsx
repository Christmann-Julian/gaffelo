import { useT } from '~/lib/i18n'
import SceneLayout from '~/layouts/scene'
import { usePage, usePoll } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'
import ProgressBar from '~/components/progress_bar'

const REFRESH = 2000

interface Props {
  total: number
  done: number
  error: 'no_games' | 'platform_unavailable' | null
}

export default function Progress({ total, done, error }: Props) {
  const { t } = useT()
  const { user } = usePage().props
  usePoll(REFRESH, {}, { autoStart: !error })

  if (error) {
    const noGames = error === 'no_games'
    return (
      <SceneLayout title={t('progressRun.title')} pose="surprised">
        <h1>{t(noGames ? 'progressRun.noGames' : 'progressRun.unavailable')}</h1>
        <p>{t(noGames ? 'progressRun.noGamesText' : 'progressRun.unavailableText')}</p>
        <Link route={user ? 'onboarding.link' : 'home'} className={buttonClass('primary', true)}>
          {t('progressRun.retry')}
        </Link>
      </SceneLayout>
    )
  }

  const label = total ? t('progressRun.count', { done, total }) : t('progressRun.importing')

  return (
    <SceneLayout title={t('progressRun.title')} pose="thinking">
      <h1>{t('progressRun.title')}</h1>
      <p>{t('progressRun.text')}</p>
      <ProgressBar value={done} max={total} label={label} />
      <strong className="small" role="status">
        {label}
      </strong>
      <Link route="puzzles.play" className={buttonClass('primary', true)}>
        {t('progressRun.puzzle')}
      </Link>
      <p className="small">{t(user ? 'progressRun.userNote' : 'progressRun.guestNote')}</p>
    </SceneLayout>
  )
}
