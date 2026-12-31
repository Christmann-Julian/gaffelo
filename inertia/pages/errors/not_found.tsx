import { useT } from '~/lib/i18n'
import SceneLayout from '~/layouts/scene'
import Adversary from '~/components/adversary'
import { buttonClass } from '~/components/button'
import { Link } from '@adonisjs/inertia/react'

export default function NotFound() {
  const { t } = useT()

  return (
    <SceneLayout title={t('errors.notFoundLabel')} pose="thinking" extra={<Adversary name="fog" />}>
      <div>
        <strong>{t('errors.notFoundLabel')}</strong>
        <h1>{t('errors.notFound')}</h1>
      </div>
      <p>{t('errors.notFoundText')}</p>
      <Link route="home" className={buttonClass('primary', true)}>
        {t('errors.home')}
      </Link>
      <Link route="puzzles.index" className={buttonClass('secondary', true)}>
        {t('errors.puzzle')}
      </Link>
    </SceneLayout>
  )
}
