import { useT } from '~/lib/i18n'
import SceneLayout from '~/layouts/scene'
import { PasswordField } from '~/components/field'
import { Form, Link } from '@adonisjs/inertia/react'
import Button, { buttonClass } from '~/components/button'

export default function ResetPassword({ token, valid }: { token: string; valid: boolean }) {
  const { t } = useT()

  if (!valid) {
    return (
      <SceneLayout title={t('auth.expiredTitle')} pose="surprised">
        <h1>{t('auth.expiredTitle')}</h1>
        <p>{t('auth.expiredText')}</p>
        <Link route="password.forgot" className={buttonClass('primary', true)}>
          {t('auth.expiredAction')}
        </Link>
      </SceneLayout>
    )
  }

  return (
    <SceneLayout title={t('auth.resetTitle')} pose="welcome" speech={t('auth.resetSpeech')}>
      <h1>{t('auth.resetTitle')}</h1>
      <Form route="password.update" routeParams={{ token }} className="form">
        {({ errors, processing }) => (
          <>
            <PasswordField
              label={t('auth.newPassword')}
              name="password"
              autoComplete="new-password"
              minLength={8}
              note={t('form.eightCharacters')}
              error={errors.password}
            />
            <PasswordField
              label={t('auth.again')}
              name="passwordConfirmation"
              autoComplete="new-password"
              error={errors.passwordConfirmation}
            />
            <Button type="submit" wide disabled={processing}>
              {t('auth.resetAction')}
            </Button>
          </>
        )}
      </Form>
    </SceneLayout>
  )
}
