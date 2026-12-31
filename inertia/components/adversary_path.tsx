import './adversary_path.css'
import { POSES } from '~/components/trompelo'
import { FACES, type AdversaryName } from '~/components/adversary'
import { Hills, PathLine, Sun, weatherOf } from '~/components/landscape'

interface Props {
  adversary: AdversaryName
  step: number
  label: string
}

const LEFT = -1
const RIGHT = 1

const WIDE = {
  viewBox: '0 0 700 368',
  line: 'M-60 344C40 336 90 322 140 306C200 288 262 334 339 315C390 302 420 264 470 254C516 245 552 226 590 190',
  steps: [
    [78, 326, RIGHT],
    [233, 311, RIGHT],
    [393, 291, LEFT],
    [470, 254, LEFT],
  ],
  adversary: { x: 520, y: 78, size: 120 },
  size: 118,
  radius: 17,
}

const TALL = {
  viewBox: '0 0 390 500',
  line: 'M-30 482C40 470 78 470 92 440C106 404 92 396 140 380C200 360 270 372 280 330C290 288 180 290 176 246C172 206 270 214 290 160',
  steps: [
    [88, 446, RIGHT],
    [229, 363, LEFT],
    [233, 289, RIGHT],
    [209, 214, LEFT],
  ],
  adversary: { x: 230, y: 62, size: 116 },
  size: 96,
  radius: 20,
}

export default function AdversaryPath({ adversary, step, label }: Props) {
  const weather = weatherOf(adversary)
  return (
    <div className="adversary-path" role="img" aria-label={label}>
      {[TALL, WIDE].map((shape) => {
        const isWide = shape === WIDE
        const [x, y, side] = shape.steps[Math.min(step, 3)]
        const isLast = step >= shape.steps.length
        const beside = side === RIGHT ? x + shape.radius * 0.6 : x - shape.radius * 0.6 - shape.size
        const left = isLast ? shape.adversary.x - shape.size * 0.85 : beside
        const top = isLast ? shape.adversary.y + 30 : y - shape.size + 6

        return (
          <svg
            key={shape.viewBox}
            viewBox={shape.viewBox}
            preserveAspectRatio="xMidYMax slice"
            className={`landscape landscape--${weather} adversary-path__scene adversary-path__scene--${isWide ? 'wide' : 'tall'}`}
            aria-hidden="true"
          >
            <g transform={isWide ? undefined : 'translate(-250 -70) scale(1.55)'}>
              <Sun />
              <Hills />
            </g>
            <PathLine d={shape.line} />
            <image
              href={FACES[adversary]}
              x={shape.adversary.x}
              y={shape.adversary.y}
              width={shape.adversary.size}
              height={shape.adversary.size}
            />
            {shape.steps.map(([cx, cy], index) => (
              <Step
                key={index}
                number={index + 1}
                state={index < step ? 'done' : index === step ? 'current' : 'todo'}
                cx={cx}
                cy={cy}
                radius={shape.radius}
              />
            ))}
            <image href={POSES.welcome} x={left} y={top} width={shape.size} height={shape.size} />
          </svg>
        )
      })}
    </div>
  )
}

interface StepProps {
  number: number
  state: 'done' | 'current' | 'todo'
  cx: number
  cy: number
  radius: number
}

function Step({ number, state, cx, cy, radius }: StepProps) {
  const r = state === 'current' ? radius * 1.2 : radius

  return (
    <g className={`adversary-path__step adversary-path__step--${state}`}>
      <ellipse className="adversary-path__shade" cx={cx} cy={cy + 3} rx={r} ry={r * 0.9} />
      <ellipse className="adversary-path__disc" cx={cx} cy={cy} rx={r} ry={r * 0.9} />
      {state === 'done' ? (
        <path className="adversary-path__check" d={`M${cx - 6} ${cy}l4.5 4.5l8 -9`} />
      ) : (
        <text className="adversary-path__number" x={cx} y={cy + r * 0.36} fontSize={r}>
          {number}
        </text>
      )}
    </g>
  )
}
