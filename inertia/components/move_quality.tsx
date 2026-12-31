import './move_quality.css'
import { useT } from '~/lib/i18n'

const EXCLAMATION = 'M0 -5.5V1.5M0 5.5h.01'
const QUESTION = 'M-2.6 -3.2A2.7 2.7 0 1 1 1.2 -.6C.3 0 0 .6 0 1.6M0 5.5h.01'

const GLYPHS = {
  brilliant: [
    [EXCLAMATION, 9.4],
    [EXCLAMATION, 14.6],
  ],
  great: [[EXCLAMATION, 12]],
  best: [
    ['M0 -5.4 1.6 -1.9 5.4 -1.5 2.6 1.1 3.4 4.9 0 2.9 -3.4 4.9 -2.6 1.1 -5.4 -1.5 -1.6 -1.9Z', 12],
  ],
  excellent: [['M-4.8 -.6V4.8M-2 4.6V-.4L.6 -5.2C2.4 -5 2.3 -3.2 1.6 -1.2H5L4 4.6Z', 12]],
  good: [['M-4.6 .4 -1.4 3.6 4.8 -3.4', 12]],
  book: [
    [
      'M0 -3.4C-1.6 -4.6 -3.6 -4.8 -5.4 -4.6V3.8C-3.6 3.6 -1.6 3.8 0 5 1.6 3.8 3.6 3.6 5.4 3.8V-4.6C3.6 -4.8 1.6 -4.6 0 -3.4ZV5',
      12,
    ],
  ],
  inaccuracy: [
    [QUESTION, 9],
    [EXCLAMATION, 15.6],
  ],
  mistake: [[QUESTION, 12]],
  miss: [['M-3.8 -3.8 3.8 3.8M3.8 -3.8 -3.8 3.8', 12]],
  blunder: [
    [QUESTION, 8.6],
    [QUESTION, 15.8],
  ],
} satisfies Record<string, [string, number][]>

export type Quality = keyof typeof GLYPHS

interface Props {
  quality: Quality
  decorative?: boolean
}

export default function MoveQuality({ quality, decorative }: Props) {
  const { t } = useT()
  const name = t(`quality.${quality}`)

  return (
    <svg
      className={`move-quality move-quality--${quality}`}
      viewBox="0 0 24 24"
      {...(decorative ? { 'aria-hidden': true } : { 'role': 'img', 'aria-label': name })}
    >
      {!decorative && <title>{name}</title>}
      <circle className="move-quality__disc" cx="12" cy="12" r="12" />
      {GLYPHS[quality].map(([path, x]) => (
        <path key={x} className="move-quality__glyph" d={path} transform={`translate(${x} 12)`} />
      ))}
    </svg>
  )
}
