import { useT } from '~/lib/i18n'
import Field from '~/components/field'
import Button from '~/components/button'
import SceneLayout from '~/layouts/scene'
import { Form, Link } from '@adonisjs/inertia/react'

export default function ForgotPassword({ sentTo }: { sentTo: string | null }) {
  const { t } = useT()

  if (sentTo) {
    return (
      <SceneLayout title={t('auth.sentTitle')} pose="welcome" speech={t('auth.sentSpeech')}>
        <h1>{t('auth.sentTitle')}</h1>
        <p>{t('auth.sentText', { email: sentTo })}</p>
        <Form route="password.send" className="form">
          {({ processing }) => (
            <>
              <input type="hidden" name="email" value={sentTo} />
              <Button type="submit" tone="secondary" wide disabled={processing}>
                {t('auth.resend')}
              </Button>
            </>
          )}
        </Form>
        <p className="row small">
          {t('auth.wrongAddress')}
          <Link route="password.forgot" className="link">
            {t('auth.fix')}
          </Link>
        </p>
      </SceneLayout>
    )
  }
  return (
    <SceneLayout title={t('auth.forgotTitle')} pose="welcome" speech={t('auth.forgotSpeech')}>
      <h1>{t('auth.forgotTitle')}</h1>
      <p>{t('auth.forgotText')}</p>
      <Form route="password.send" className="form">
        {({ errors, processing }) => (
          <>
            <Field
              label={t('form.email')}
              name="email"
              type="email"
              placeholder={t('form.emailExample')}
              autoComplete="username"
              error={errors.email}
              required
            />
            <Button type="submit" wide disabled={processing}>
              {t('auth.receiveLink')}
            </Button>
          </>
        )}
      </Form>
      <p className="row small">
        {t('auth.remember')}
        <Link route="session.create" className="link">
          {t('nav.login')}
        </Link>
      </p>
    </SceneLayout>
  )
}
