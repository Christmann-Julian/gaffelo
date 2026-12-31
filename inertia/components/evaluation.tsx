import './evaluation.css'
import type { CSSProperties } from 'react'
import { useT } from '~/lib/i18n'

export type Evaluation = {
  cp: number | null
  mate: number | null
}

function whiteChance({ cp, mate }: Evaluation) {
  if (mate !== null) return mate > 0 ? 100 : 0
  return 100 / (1 + Math.exp(-0.00368208 * (cp ?? 0)))
}

function score({ cp, mate }: Evaluation, locale: string) {
  if (mate !== null) return `#${Math.abs(mate)}`
  const pawns = (cp ?? 0) / 100

  return new Intl.NumberFormat(locale, {
    signDisplay: 'exceptZero',
    maximumFractionDigits: 1,
  }).format(pawns)
}

interface BarProps {
  evaluation: Evaluation | undefined
  orientation: 'white' | 'black'
}

export function EvalBar({ evaluation = { cp: 0, mate: null }, orientation }: BarProps) {
  const { locale } = useT()
  const white = whiteChance(evaluation)
  const text = score(evaluation, locale)

  return (
    <div
      className={`eval-bar eval-bar--${orientation}`}
      style={{ '--value': `${white}%` } as CSSProperties}
      role="img"
      aria-label={text}
    >
      <span className={`eval-bar__score ${white < 50 ? 'eval-bar__score--black' : ''}`}>
        {text}
      </span>
    </div>
  )
}

interface CurveProps {
  evaluations: Evaluation[]
  current: number
  mistakes: number[]
  onSelect: (count: number) => void
}

const WIDTH = 300
const HEIGHT = 70

export function EvalCurve({ evaluations, current, mistakes, onSelect }: CurveProps) {
  const { t } = useT()
  const last = Math.max(evaluations.length - 1, 1)
  const point = (index: number) => ({
    x: (index / last) * WIDTH,
    y: HEIGHT - (whiteChance(evaluations[index]) / 100) * HEIGHT,
  })
  const line = evaluations.map((_, index) => `${point(index).x} ${point(index).y}`).join('L')

  return (
    <figure className="eval-curve">
      <figcaption className="eval-curve__label">{t('games.whiteAhead')}</figcaption>
      <svg
        className="eval-curve__chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={t('games.curve')}
        onClick={(event) => {
          const { left, width } = event.currentTarget.getBoundingClientRect()
          onSelect(Math.round(((event.clientX - left) / width) * last))
        }}
      >
        <path className="eval-curve__area" d={`M0 ${HEIGHT}L${line}L${WIDTH} ${HEIGHT}Z`} />
        <path className="eval-curve__middle" d={`M0 ${HEIGHT / 2}H${WIDTH}`} />
        <path className="eval-curve__line" d={`M${line}`} />
        <path className="eval-curve__current" d={`M${(current / last) * WIDTH} 0V${HEIGHT}`} />
        {mistakes
          .filter((index) => index <= last)
          .map((index) => (
            // A line without length: a round dot, even on a stretched drawing
            <path
              key={index}
              className="eval-curve__mistake"
              d={`M${point(index).x} ${point(index).y}h0.01`}
            />
          ))}
      </svg>
      <span className="eval-curve__label">{t('games.blackAhead')}</span>
    </figure>
  )
}
