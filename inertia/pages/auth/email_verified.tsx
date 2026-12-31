import { useT } from '~/lib/i18n'
import SceneLayout from '~/layouts/scene'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'
import type { AdversaryName } from '~/components/adversary'

interface Props {
  email: string
  adversary: AdversaryName | null
  games: number
}

export default function EmailVerified({ email, adversary, games }: Props) {
  const { t } = useT()

  return (
    <SceneLayout
      title={t('auth.verifiedTitle')}
      pose="cheering"
      speech={adversary ? t(`adversary.${adversary}.verified`) : t('auth.verifiedSpeech')}
    >
      <h1>{t('auth.verifiedTitle')}</h1>
      <p>
        {adversary
          ? t('auth.verifiedText', {
              email,
              name: t(`adversary.${adversary}.name`),
              count: games,
            })
          : t('auth.verifiedLink', { email })}
      </p>
      <Link
        route={adversary || games ? 'today' : 'onboarding.link'}
        className={buttonClass('primary', true)}
      >
        {t(adversary || games ? 'auth.begin' : 'auth.linkGames')}
      </Link>
    </SceneLayout>
  )
}
