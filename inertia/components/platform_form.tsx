import { useState } from 'react'
import { useT } from '~/lib/i18n'
import Field from '~/components/field'
import Button from '~/components/button'
import Choices from '~/components/choices'
import { Form } from '@adonisjs/inertia/react'

export default function PlatformForm({ note }: { note?: string }) {
  const { t } = useT()
  const [platform, setPlatform] = useState<'lichess' | 'chess_com'>('lichess')

  return (
    <Form route="analysis.store" className="form">
      {({ errors, processing }) => (
        <>
          <Choices
            legend={t('form.platform')}
            name="platform"
            value={platform}
            onChange={setPlatform}
            options={[
              { value: 'lichess', label: 'Lichess' },
              { value: 'chess_com', label: 'Chess.com' },
            ]}
          />
          <Field
            label={t('form.username')}
            name="username"
            placeholder={t('form.usernameExample')}
            error={errors.username}
            note={note}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
          <Button type="submit" wide disabled={processing}>
            {t('form.analyze')}
          </Button>
        </>
      )}
    </Form>
  )
}
