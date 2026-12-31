import { useT } from '~/lib/i18n'
import SceneLayout from '~/layouts/scene'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'

export default function Limit() {
  const { t } = useT()

  return (
    <SceneLayout title={t('training.limit')} pose="victory" withNav>
      <h1>{t('training.limit')}</h1>
      <p>{t('training.limitText')}</p>
      <div className="focus__actions">
        <Link route="puzzles.index" className={buttonClass()}>
          {t('training.puzzles')}
        </Link>
        <Link route="pricing" className={buttonClass('secondary')}>
          {t('training.premium')}
        </Link>
      </div>
    </SceneLayout>
  )
}
