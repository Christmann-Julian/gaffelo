import { useT } from '~/lib/i18n'
import Button from '~/components/button'
import SceneLayout from '~/layouts/scene'
import { Form, Link } from '@adonisjs/inertia/react'
import Field, { PasswordField } from '~/components/field'

export default function Login() {
  const { t } = useT()

  return (
    <SceneLayout title={t('auth.loginTitle')} pose="welcome" speech={t('auth.loginSpeech')}>
      <h1>{t('auth.loginTitle')}</h1>
      <Form route="session.store" className="form" resetOnError={['password']}>
        {({ errors, processing }) => (
          <>
            <Field
              label={t('form.email')}
              name="email"
              type="email"
              placeholder={t('form.emailExample')}
              autoComplete="username"
              error={
                errors.email ?? (errors as Record<string, string | undefined>).E_INVALID_CREDENTIALS
              }
              required
            />
            <PasswordField
              label={t('form.password')}
              name="password"
              autoComplete="current-password"
              error={errors.password}
            />
            <Link route="password.forgot" className="link">
              {t('auth.forgot')}
            </Link>
            <Button type="submit" wide disabled={processing}>
              {t('nav.login')}
            </Button>
          </>
        )}
      </Form>
      <p className="row small">
        {t('auth.noAccount')}
        <Link route="signup.create" className="link">
          {t('nav.signup')}
        </Link>
      </p>
    </SceneLayout>
  )
}
