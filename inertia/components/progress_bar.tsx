import './progress_bar.css'
import type { CSSProperties } from 'react'

interface Props {
  value: number
  max: number
  label: string
  tone?: 'violet' | 'sun'
}

export default function ProgressBar({ value, max, label, tone = 'violet' }: Props) {
  return (
    <div
      className={`progress-bar progress-bar--${tone}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      style={{ '--value': `${max ? (100 * value) / max : 0}%` } as CSSProperties}
    />
  )
}
