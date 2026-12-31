import './board.css'
import Icon from '~/components/icon'
import { useT } from '~/lib/i18n'
import type { Arrow, Mark } from '~/lib/chess'
import { sideToMove, toMove } from '~/lib/chess'
import { Chess, type Square } from 'chess.js'
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

const PIECES = import.meta.glob<string>('../assets/piece-*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})
const FILES = [...'abcdefgh']
const PROMOTIONS = ['q', 'r', 'b', 'n'] as const
const DRAG_DISTANCE = 6

function pieceImage(color: string, type: string) {
  return PIECES[`../assets/piece-${color}${type}.svg`]
}

interface Props {
  fen: string
  orientation: 'white' | 'black'
  lastMove?: string | null
  mode?: 'move' | 'square'
  pending?: string | null
  onPick?: (answer: string) => void
  marks?: Mark[]
  badge?: ReactNode
  arrows?: Arrow[]
}

export default function Board(props: Props) {
  const {
    fen,
    orientation,
    lastMove,
    mode,
    pending,
    onPick,
    marks = [],
    arrows = [],
    badge,
  } = props
  const { t } = useT()
  const chess = useMemo(() => new Chess(fen), [fen])
  const [selection, setSelection] = useState<{ fen: string; square: string } | null>(null)
  const [promotion, setPromotion] = useState<{ fen: string; from: string; to: string } | null>(null)
  const [focused, setFocused] = useState(orientation === 'white' ? 'e2' : 'e7')
  const [drag, setDrag] = useState<{ from: string; x: number; y: number } | null>(null)
  const start = useRef<{ from: string; x: number; y: number } | null>(null)
  const board = useRef<HTMLDivElement>(null)

  const selected = selection?.fen === fen ? selection.square : null
  const promoting = promotion?.fen === fen ? promotion : null
  const targets = useMemo(
    () =>
      selected ? chess.moves({ square: selected as Square, verbose: true }).map((m) => m.to) : [],
    [chess, selected]
  )
  const ranks = orientation === 'white' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8]
  const files = orientation === 'white' ? FILES : [...FILES].reverse()

  const isMine = (square: string) => chess.get(square as Square)?.color === chess.turn()

  function tryMove(from: string, to: string) {
    const move = chess
      .moves({ square: from as Square, verbose: true })
      .find((item) => item.to === to)
    if (!move) return false
    setSelection(null)
    if (move.promotion) setPromotion({ fen, from, to })
    else onPick?.(from + to)
    return true
  }

  function choose(square: string) {
    setFocused(square)
    if (mode === 'square') return onPick?.(square)
    if (mode !== 'move') return
    if (selected && tryMove(selected, square)) return
    setSelection(isMine(square) && square !== selected ? { fen, square } : null)
  }

  function onPointerDown(event: PointerEvent, square: string) {
    if (mode !== 'move' || !isMine(square) || event.button !== 0) return
    start.current = { from: square, x: event.clientX, y: event.clientY }
  }

  const drop = useRef(tryMove)
  useEffect(() => {
    drop.current = tryMove
  })

  useEffect(() => {
    if (mode !== 'move') return

    const move = (event: globalThis.PointerEvent) => {
      if (!start.current) return
      const x = event.clientX - start.current.x
      const y = event.clientY - start.current.y
      if (Math.hypot(x, y) > DRAG_DISTANCE) setDrag({ from: start.current.from, x, y })
    }

    const end = (event: globalThis.PointerEvent) => {
      const from = start.current?.from
      start.current = null
      setDrag(null)
      if (!from || event.type === 'pointercancel') return
      const target = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-square]')?.dataset.square
      if (target && target !== from) drop.current(from, target)
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)

    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
  }, [mode])

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[
      event.key
    ]
  
    if (!step) return
  
    event.preventDefault()
    const column = files.indexOf(focused[0]) + step[0]
    const row = ranks.indexOf(Number(focused[1])) + step[1]
  
    if (!files[column] || !ranks[row]) return
  
    const square = `${files[column]}${ranks[row]}`
    setFocused(square)
    board.current?.querySelector<HTMLElement>(`[data-square="${square}"]`)?.focus()
  }

  const last = lastMove ? toMove(lastMove) : null
  const answer = pending && mode === 'move' ? toMove(pending) : null

  function label(square: string) {
    const piece = chess.get(square as Square)
    if (!piece) return t('board.empty', { square })
    const name = t(`board.pieces.${piece.type}`)

    return `${square}, ${t(piece.color === 'w' ? 'board.white' : 'board.black', { piece: name })}`
  }

  function squareClass(square: string, dark: boolean) {
    const names = ['board__square', dark ? 'board__square--dark' : 'board__square--light']

    if (square === last?.from) names.push('board__square--from')
    if (square === last?.to) names.push('board__square--to')
    if (square === selected || square === answer?.from) names.push('board__square--selected')
    if (square === answer?.to || (mode === 'square' && square === pending)) {
      names.push('board__square--pending')
    }

    if (targets.includes(square as Square)) names.push('board__square--target')
    const mark = marks.find((item) => item.square === square)
    if (mark) names.push(`board__square--${mark.tone}`)

    return names.join(' ')
  }

  return (
    <div className="board">
      <div
        ref={board}
        className="board__grid"
        role="group"
        aria-label={t('board.label')}
        onKeyDown={mode && onKeyDown}
      >
        {ranks.flatMap((rank, row) =>
          files.map((file, column) => {
            const square = `${file}${rank}`
            const piece = chess.get(square as Square)
            const mark = marks.find((item) => item.square === square)
            const moving = drag?.from === square
            const content = (
              <>
                {column === 0 && <span className="board__rank">{rank}</span>}
                {row === 7 && <span className="board__file">{file}</span>}
                {piece && (
                  <img
                    className={`board__piece ${moving ? 'board__piece--dragged' : ''}`}
                    style={
                      moving
                        ? ({ '--x': `${drag.x}px`, '--y': `${drag.y}px` } as CSSProperties)
                        : undefined
                    }
                    src={pieceImage(piece.color, piece.type)}
                    alt=""
                    draggable={false}
                  />
                )}
                {badge && square === last?.to && <span className="board__badge">{badge}</span>}
                {mark && mark.tone !== 'hint' && (
                  <span className={`board__badge board__badge--${mark.tone}`}>
                    <Icon name={mark.tone === 'good' ? 'check' : 'cross'} />
                  </span>
                )}
              </>
            )
            const className = squareClass(square, (FILES.indexOf(file) + rank) % 2 === 1)
            return mode ? (
              <button
                key={square}
                type="button"
                className={`${className} ${isMine(square) && mode === 'move' ? 'board__square--mine' : ''}`}
                data-square={square}
                aria-label={label(square)}
                aria-pressed={square === selected || square === pending}
                tabIndex={square === focused ? 0 : -1}
                onClick={() => choose(square)}
                onPointerDown={(event) => onPointerDown(event, square)}
              >
                {content}
              </button>
            ) : (
              <div key={square} className={className} data-square={square}>
                {content}
              </div>
            )
          })
        )}
      </div>

      {arrows.length > 0 && <Arrows arrows={arrows} files={files} ranks={ranks} />}

      {promoting && (
        <div className="board__promotion" role="dialog" aria-label={t('board.promote')}>
          {PROMOTIONS.map((type) => (
            <button
              key={type}
              type="button"
              className="board__choice"
              aria-label={t(`board.pieces.${type}`)}
              autoFocus={type === 'q'}
              onClick={() => {
                setPromotion(null)
                onPick?.(promoting.from + promoting.to + type)
              }}
            >
              <img src={pieceImage(sideToMove(fen)[0], type)} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Arrows({ arrows, files, ranks }: { arrows: Arrow[]; files: string[]; ranks: number[] }) {
  const center = (square: string) => [
    files.indexOf(square[0]) + 0.5,
    ranks.indexOf(Number(square[1])) + 0.5,
  ]

  return (
    <svg className="board__arrows" viewBox="0 0 8 8" aria-hidden="true">
      {arrows.map(({ from, to, tone = 'bad' }) => {
        const [x1, y1] = center(from)
        const [x2, y2] = center(to)
        const length = Math.hypot(x2 - x1, y2 - y1)
        const [dx, dy] = [(x2 - x1) / length, (y2 - y1) / length]
        const [tipX, tipY] = [x2 - dx * 0.2, y2 - dy * 0.2]
        const [baseX, baseY] = [tipX - dx * 0.38, tipY - dy * 0.38]
        const shaft = `M${x1 + dx * 0.25} ${y1 + dy * 0.25}L${baseX} ${baseY}`
        const head = `M${tipX} ${tipY}L${baseX - dy * 0.22} ${baseY + dx * 0.22}L${baseX + dy * 0.22} ${baseY - dx * 0.22}Z`
        return (
          <g key={from + to} className={`board__arrow board__arrow--${tone}`}>
            <path className="board__arrow-outline" d={shaft + head} />
            <path className="board__arrow-line" d={shaft + head} />
          </g>
        )
      })}
    </svg>
  )
}
