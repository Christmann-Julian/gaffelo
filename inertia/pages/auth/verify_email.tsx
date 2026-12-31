import { useT } from '~/lib/i18n'
import Field from '~/components/field'
import Button from '~/components/button'
import SceneLayout from '~/layouts/scene'
import { Form } from '@adonisjs/inertia/react'

export default function VerifyEmail({ email, canFix }: { email: string; canFix: boolean }) {
  const { t } = useT()

  return (
    <SceneLayout title={t('auth.verifyTitle')} pose="cheering" speech={t('auth.verifySpeech')}>
      <h1>{t('auth.verifyTitle')}</h1>
      <p>{t('auth.verifyText', { email })}</p>
      <Form route="verify_email.resend" className="form">
        {({ processing }) => (
          <Button type="submit" wide disabled={processing}>
            {t('auth.resend')}
          </Button>
        )}
      </Form>
      {canFix && (
        <details className="form">
          <summary className="link">
            {t('auth.wrongAddress')} {t('auth.fix')}
          </summary>
          <Form route="verify_email.update" className="form">
            {({ errors, processing }) => (
              <>
                <Field
                  label={t('form.email')}
                  name="email"
                  type="email"
                  defaultValue={email}
                  error={errors.email}
                  required
                />
                <Button type="submit" tone="secondary" wide disabled={processing}>
                  {t('auth.fixAction')}
                </Button>
              </>
            )}
          </Form>
        </details>
      )}
    </SceneLayout>
  )
}
