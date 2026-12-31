import './show.css'
import { useEffect, useRef, useState } from 'react'
import { useT } from '~/lib/i18n'
import Board from '~/components/board'
import Button, { buttonClass } from '~/components/button'
import type { Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'
import SiteLayout, { Banner } from '~/layouts/site'
import { openingFamily } from '~/lib/openings'
import { Speech } from '~/components/trompelo'
import MoveQuality, { type Quality } from '~/components/move_quality'
import { EvalBar, EvalCurve, type Evaluation } from '~/components/evaluation'
import Adversary, { type AdversaryName } from '~/components/adversary'
import { explain, type Idea, ideaArrows, localSan, toMove } from '~/lib/chess'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const REPLAY_SPEED = 900

type Moment = {
  ply: number
  adversary: AdversaryName | null
  san: string
  best: string
  refutation: Idea | null
}

type Position = {
  uci: string
  san: string
  fen: string
}

interface Props {
  game: Data.Game
  moves: (Position & {
    quality: Quality
    opening: string | null
    line: Position[]
  })[]
  evaluations: Evaluation[]
  moments: Moment[]
}

export default function Game({ game, moves, evaluations, moments }: Props) {
  const { t, locale, day } = useT()
  const [shown, setShown] = useState(0)
  const [lineStep, setLineStep] = useState<number | null>(null)
  const [replaying, setReplaying] = useState(false)

  const last = moves[shown - 1]
  const moment =
    moments.find((item) => item.ply === shown - 1) ??
    moments.find((item) => item.ply === shown - 2 && item.refutation?.uci === last?.uci)
  const linePly = last?.line.length ? shown - 1 : (moment?.ply ?? shown - 1)
  const line = moves[linePly]?.line ?? []

  const count = lineStep ?? shown
  const isOver = count >= (lineStep === null ? moves.length : line.length)
  const setCount = lineStep === null ? setShown : setLineStep

  useEffect(() => {
    if (!replaying || isOver) return
    const timer = setTimeout(() => setCount(count + 1), REPLAY_SPEED)
    return () => clearTimeout(timer)
  }, [replaying, isOver, count, setCount])

  const go = (target: number) => {
    setReplaying(false)
    setLineStep(null)
    setShown(Math.min(Math.max(target, 0), moves.length))
  }
  function stepTo(target: number) {
    setReplaying(false)
    setCount(target)
  }
  function showLine() {
    setLineStep(0)
    setReplaying(true)
  }
  function replay() {
    if (isOver) setCount(0)
    setReplaying(!replaying || isOver)
  }

  const isPunished = !!moment && moment.ply === shown - 2
  const arrows = moment?.refutation
    ? isPunished
      ? ideaArrows(moment.refutation, 'bad')
      : [{ ...toMove(moment.refutation.uci), tone: 'bad' as const }]
    : []
  const punishedSquare = isPunished ? toMove(moves[moment.ply].uci).to : null
  const figure = moments.find((item) => item.adversary)?.adversary
  const opening = openingFamily(game.openingName, locale)

  return (
    <SiteLayout title={t('games.against', { name: game.opponentName })}>
      <Banner
        title={t('games.against', { name: game.opponentName })}
        subtitle={t('games.summary', {
          result: t(`games.${game.result}`),
          side: t(game.color === 'white' ? 'games.withWhite' : 'games.withBlack'),
          date: [opening, day(game.playedAt)].filter(Boolean).join(', '),
        })}
        figure={figure && <Adversary name={figure} />}
      />
      <div className="site__content game wrap">
        <div className="game__board">
          {lineStep === null ? (
            <>
              <EvalBar evaluation={evaluations[shown]} orientation={game.color} />
              <Board
                fen={last?.fen ?? START}
                lastMove={last?.uci}
                orientation={game.color}
                arrows={arrows}
                marks={
                  punishedSquare && toMove(last.uci).to !== punishedSquare
                    ? [{ square: punishedSquare, tone: 'bad' }]
                    : []
                }
                badge={last && <MoveQuality quality={last.quality} />}
              />
            </>
          ) : (
            <>
              <EvalBar evaluation={evaluations[linePly]} orientation={game.color} />
              <Board
                fen={(line[lineStep - 1] ?? moves[linePly - 1])?.fen ?? START}
                lastMove={(line[lineStep - 1] ?? moves[linePly - 1])?.uci}
                orientation={game.color}
                badge={lineStep === 1 && <MoveQuality quality="best" />}
              />
            </>
          )}
        </div>
        <section className="game__panel">
          <div className="game__note" aria-live="polite">
            {lineStep === null ? (
              <>
                {last ? (
                  <p className="game__verdict">
                    <MoveQuality quality={last.quality} decorative />
                    <strong>{localSan(last.san, locale)}</strong> {t(`quality.${last.quality}`)}
                  </p>
                ) : (
                  <p>{t(moments.length ? 'games.start' : 'games.noMistake')}</p>
                )}
                {last?.opening && (
                  <Speech pose="explaining">
                    {t('games.book', { name: openingFamily(last.opening, locale) })}
                  </Speech>
                )}
                {moment ? (
                  <p className="game__mistake">
                    <strong>
                      {moment.adversary
                        ? t('games.lets', {
                            move: localSan(moment.san, locale),
                            name: t(`adversary.${moment.adversary}.name`),
                          })
                        : t('games.mistake', { move: localSan(moment.san, locale) })}
                    </strong>{' '}
                    {moment.refutation && explain(moment.refutation, t, locale)}{' '}
                    {t('games.better', { move: localSan(moment.best, locale) })}
                  </p>
                ) : (
                  !!last?.line.length && (
                    <p>{t('games.better', { move: localSan(last.line[0].san, locale) })}</p>
                  )
                )}
                {line.length > 0 && (
                  <Button tone="secondary" onClick={showLine}>
                    {t('games.showLine')}
                  </Button>
                )}
              </>
            ) : (
              <>
                <Speech pose="explaining">
                  {t('games.line', { move: localSan(line[0].san, locale) })}
                </Speech>
                <BestLine line={line} ply={linePly} shown={lineStep} onSelect={stepTo} />
                <Button tone="secondary" onClick={() => go(shown)}>
                  {t('games.leaveLine')}
                </Button>
              </>
            )}
          </div>
          {/* The best line takes room from the list: a new key centers the current move again */}
          <MoveList
            key={lineStep === null ? 'game' : 'line'}
            moves={moves}
            shown={shown}
            onSelect={go}
          />
          <EvalCurve
            evaluations={evaluations}
            current={shown}
            mistakes={moments.map((item) => item.ply + 1)}
            onSelect={go}
          />
          <div className="game__controls">
            <Button
              tone="secondary"
              aria-label={t('games.back')}
              disabled={count === 0}
              onClick={() => stepTo(count - 1)}
            >
              ‹
            </Button>
            <Button
              tone="secondary"
              aria-label={t('games.forward')}
              disabled={isOver}
              onClick={() => stepTo(count + 1)}
            >
              ›
            </Button>
            <Button tone="secondary" onClick={replay}>
              {t(replaying && !isOver ? 'games.pause' : 'games.replay')}
            </Button>
            <Link route="training.store" as="button" className={buttonClass()}>
              {t('games.train')}
            </Link>
          </div>
        </section>
      </div>
    </SiteLayout>
  )
}

interface BestLineProps {
  line: Position[]
  ply: number
  shown: number
  onSelect: (count: number) => void
}

function BestLine({ line, ply, shown, onSelect }: BestLineProps) {
  const { t, locale } = useT()

  return (
    <ol className="best-line" aria-label={t('games.showLine')}>
      {line.map((move, index) => {
        const isWhite = (ply + index) % 2 === 0
        const number = Math.floor((ply + index) / 2) + 1
        return (
          <li key={index} className="best-line__item">
            {(isWhite || index === 0) && (
              <span className="moves__number">{isWhite ? `${number}.` : `${number}…`}</span>
            )}
            <button
              type="button"
              className="best-line__move"
              aria-current={index === shown - 1 ? 'step' : undefined}
              onClick={() => onSelect(index + 1)}
            >
              {localSan(move.san, locale)}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

interface MoveListProps {
  moves: Props['moves']
  shown: number
  onSelect: (count: number) => void
}

function MoveList({ moves, shown, onSelect }: MoveListProps) {
  const { t, locale } = useT()
  const rows = Array.from({ length: Math.ceil(moves.length / 2) }, (_, row) => row)
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>('[aria-current]')?.parentElement
    if (list.current && row) {
      list.current.scrollTop = row.offsetTop - (list.current.clientHeight - row.offsetHeight) / 2
    }
  }, [shown])

  return (
    <ol ref={list} className="moves" aria-label={t('games.moves')}>
      {rows.map((row) => (
        <li key={row} className="moves__row">
          <span className="moves__number">{row + 1}</span>
          {[row * 2, row * 2 + 1].map((ply) => {
            const move = moves[ply]
            if (!move) return null
            return (
              <button
                key={ply}
                type="button"
                className="moves__move"
                aria-current={ply === shown - 1 ? 'step' : undefined}
                onClick={() => onSelect(ply + 1)}
              >
                <MoveQuality quality={move.quality} />
                {localSan(move.san, locale)}
              </button>
            )
          })}
        </li>
      ))}
    </ol>
  )
}
