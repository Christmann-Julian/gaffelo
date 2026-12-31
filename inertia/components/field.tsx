import './field.css'
import { useT } from '~/lib/i18n'
import { type ComponentPropsWithoutRef, type ReactNode, useId, useState } from 'react'

interface FieldProps extends ComponentPropsWithoutRef<'input'> {
  label: string
  error?: string
  note?: string
  children?: ReactNode
}

export default function Field({ label, error, note, children, ...input }: FieldProps) {
  const id = useId()
  const help = error ?? note

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className={`field__box ${error ? 'field__box--error' : ''}`}>
        <input
          {...input}
          id={id}
          className="field__input"
          aria-invalid={!!error}
          aria-describedby={help ? `${id}-help` : undefined}
        />
        {children}
      </div>
      {help && (
        <p id={`${id}-help`} className={error ? 'field__error' : 'field__note'}>
          {help}
        </p>
      )}
    </div>
  )
}

export function PasswordField(props: Omit<FieldProps, 'type' | 'children'>) {
  const { t } = useT()
  const [visible, setVisible] = useState(false)

  return (
    <Field {...props} type={visible ? 'text' : 'password'} required>
      <button
        type="button"
        className="field__toggle"
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
      >
        {t(visible ? 'form.hide' : 'form.show')}
      </button>
    </Field>
  )
}

interface CheckboxProps extends ComponentPropsWithoutRef<'input'> {
  error?: string
  children: ReactNode
}

export function Checkbox({ error, children, ...input }: CheckboxProps) {
  return (
    <div>
      <label className="checkbox">
        <input {...input} type="checkbox" className="checkbox__input" aria-invalid={!!error} />
        <span>{children}</span>
      </label>
      {error && <p className="field__error">{error}</p>}
    </div>
  )
}
