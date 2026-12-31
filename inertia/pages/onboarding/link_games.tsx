import { useT } from '~/lib/i18n'
import SceneLayout from '~/layouts/scene'
import { Link } from '@adonisjs/inertia/react'
import PlatformForm from '~/components/platform_form'

export default function LinkGames() {
  const { t } = useT()

  return (
    <SceneLayout title={t('auth.linkGames')} pose="welcome" speech={t('link.speech')}>
      <h1>{t('link.title')}</h1>
      <PlatformForm note={t('link.note')} />
      <p className="row small">
        {t('link.notNow')}
        <Link route="today" className="link">
          {t('link.later')}
        </Link>
      </p>
    </SceneLayout>
  )
}
