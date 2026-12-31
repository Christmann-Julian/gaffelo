import './button.css'
import type { ComponentPropsWithoutRef } from 'react'

export type ButtonTone = 'primary' | 'secondary' | 'light'

export function buttonClass(tone: ButtonTone = 'primary', wide = false) {
  return `button button--${tone} ${wide ? 'button--wide' : ''}`
}

interface Props extends ComponentPropsWithoutRef<'button'> {
  tone?: ButtonTone
  wide?: boolean
}

export default function Button({ tone, wide, type = 'button', ...props }: Props) {
  return <button {...props} type={type} className={buttonClass(tone, wide)} />
}
