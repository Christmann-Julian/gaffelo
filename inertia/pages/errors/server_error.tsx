import { useT } from '~/lib/i18n'
import SceneLayout from '~/layouts/scene'
import Button, { buttonClass } from '~/components/button'
import { Link } from '@adonisjs/inertia/react'

export default function ServerError() {
  const { t } = useT()

  return (
    <SceneLayout title={t('errors.serverLabel')} pose="surprised" weather="night">
      <div>
        <strong>{t('errors.serverLabel')}</strong>
        <h1>{t('errors.server')}</h1>
      </div>
      <p>{t('errors.serverText')}</p>
      <Button wide onClick={() => window.location.reload()}>
        {t('errors.retry')}
      </Button>
      <Link route="home" className={buttonClass('secondary', true)}>
        {t('errors.home')}
      </Link>
    </SceneLayout>
  )
}
