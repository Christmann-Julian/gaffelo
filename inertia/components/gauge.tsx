import './gauge.css'
import { useT } from '~/lib/i18n'
import type { CSSProperties } from 'react'

const GOAL = 2

interface Props {
  count: number
  total: number
  start?: number | null
}

export default function Gauge({ count, total, start }: Props) {
  const { t } = useT()
  const part = (value: number) => `${(100 * value) / Math.max(total, 1)}%`
  const values = {
    '--count': part(count),
    '--start': part(Math.max(start ?? count, count)),
    '--goal': part(GOAL),
  } as CSSProperties

  return (
    <div className="gauge">
      <div className="gauge__bar" style={values} />
      <div className="gauge__labels">
        <span>{t('gauge.goal')}</span>
        <span>{t('gauge.games', { count, total })}</span>
      </div>
    </div>
  )
}
