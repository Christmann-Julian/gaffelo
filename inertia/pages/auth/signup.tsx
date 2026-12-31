import { localPath } from '~/client'
import { useT } from '~/lib/i18n'
import Button from '~/components/button'
import SceneLayout from '~/layouts/scene'
import { Form, Link } from '@adonisjs/inertia/react'
import Field, { Checkbox, PasswordField } from '~/components/field'
import Adversary, { type AdversaryName } from '~/components/adversary'
import './signup.css'

interface Props {
  analysis: { adversary: AdversaryName | null; games: number } | null
}

export default function Signup({ analysis }: Props) {
  const { t } = useT()
  const adversary = analysis?.adversary

  return (
    <SceneLayout
      title={t('nav.signup')}
      pose="cheering"
      speech={adversary ? t(`adversary.${adversary}.awaits`) : t('auth.signupSpeech')}
    >
      <h1>{t('auth.signupTitle')}</h1>
      {adversary ? (
        <div className="kept">
          <div className="kept__face">
            <Adversary name={adversary} />
          </div>
          <p>
            {t('auth.signupKept', {
              name: t(`adversary.${adversary}.name`),
              count: analysis.games,
            })}
          </p>
        </div>
      ) : (
        <p>{t('auth.signupNext')}</p>
      )}

      <Form route="signup.store" className="form" resetOnError={['password']}>
        {({ errors, processing }) => (
          <>
            <Field
              label={t('form.email')}
              name="email"
              type="email"
              placeholder={t('form.emailExample')}
              autoComplete="email"
              error={errors.email}
              required
            />
            <PasswordField
              label={t('auth.choosePassword')}
              name="password"
              autoComplete="new-password"
              minLength={8}
              note={t('form.eightCharacters')}
              error={errors.password}
            />
            <input
              type="hidden"
              name="timezone"
              value={Intl.DateTimeFormat().resolvedOptions().timeZone}
            />
            <Checkbox name="terms" error={errors.terms} required>
              {t('auth.acceptStart')}{' '}
              <a href={localPath('/conditions')} target="_blank" rel="noreferrer">
                {t('auth.acceptTerms')}
              </a>{' '}
              {t('auth.acceptAnd')}{' '}
              <a href={localPath('/confidentialite')} target="_blank" rel="noreferrer">
                {t('auth.acceptPrivacy')}
              </a>
              .
            </Checkbox>
            <Checkbox name="marketing" value="true">
              {t('auth.marketing')}
            </Checkbox>
            <Button type="submit" wide disabled={processing}>
              {t('auth.create')}
            </Button>
          </>
        )}
      </Form>
      <p className="row small">
        {t('auth.already')}
        <Link route="session.create" className="link">
          {t('nav.login')}
        </Link>
      </p>
    </SceneLayout>
  )
}
