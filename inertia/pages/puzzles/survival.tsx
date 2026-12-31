import './survival.css'
import { useState } from 'react'
import { localPath } from '~/client'
import { useT } from '~/lib/i18n'
import { post } from '~/lib/api'
import Stats from '~/components/stats'
import Board from '~/components/board'
import { puzzleGoal } from '~/lib/puzzle'
import Verdict from '~/components/verdict'
import FocusLayout from '~/layouts/focus'
import { router } from '@inertiajs/react'
import type { Data } from '@generated/data'
import { Speech } from '~/components/trompelo'
import { Link } from '@adonisjs/inertia/react'
import ProgressBar from '~/components/progress_bar'
import { useExercise } from '~/lib/use_exercise'
import Button, { buttonClass } from '~/components/button'
import { explain, type Idea, localSan, sanOf, sideToMove } from '~/lib/chess'

interface Props {
  puzzle: Data.Puzzle
  fen: string
  lastMove: string
  score: number
  record: number
}

interface Failure {
  played: string
  solution: string
  idea: Idea | null
}

interface Answer {
  correct: boolean
  reply: string | null
  score: number
  record: number
  failure: Failure | null
}

export default function Survival(props: Props) {
  return <Round key={props.puzzle.id} {...props} />
}

function Round({ puzzle, fen, lastMove, score, record }: Props) {
  const { t, locale } = useT()
  const board = useExercise({ fen, lastMove })
  const { pending, position } = board
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [over, setOver] = useState<(Failure & { record: number }) | null>(null)

  async function validate() {
    if (!pending) return
    setBusy(true)
    setFailed(false)
    try {
      const result = await post<Answer>(localPath('/puzzles/match-a-mort/reponse'), {
        answer: pending,
      })
      if (result.failure) {
        setOver({ ...result.failure, record: result.record })
        board.setOutcome({
          correct: true,
          answer: result.failure.solution,
          idea: result.failure.idea,
          isSolution: true,
        })
      } else if (result.reply) {
        board.advance(pending, result.reply)
      } else {
        return router.reload({ onFinish: () => setBusy(false) })
      }
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }

  return (
    <FocusLayout
      title={t('puzzles.survival')}
      quitTo="/puzzles"
      tone="night"
      label={t('puzzles.number', { count: score + 1 })}
      board={
        <Board
          fen={board.fen}
          lastMove={board.lastMove}
          orientation={sideToMove(position.fen)}
          marks={board.marks}
          arrows={board.arrows}
          mode={over || busy ? undefined : 'move'}
          pending={over ? null : pending}
          onPick={board.setPending}
        />
      }
    >
      {over ? (
        <>
          <Verdict correct={false}>{t('puzzles.over', { count: score + 1 })}</Verdict>
          <Stats
            items={[
              { label: t('puzzles.solvedInARow'), value: score },
              { label: t('puzzles.yourRecord'), value: over.record },
            ]}
          />
          <p>
            {t('puzzles.played', { move: localSan(over.played, locale) })}{' '}
            {over.idea && explain(over.idea, t, locale)}
          </p>
          <Speech pose="cheering">{t('puzzles.keep')}</Speech>
          <div className="focus__actions">
            <Link route="survival.store" as="button" className={buttonClass()}>
              {t('puzzles.retry')}
            </Link>
            <Link route="puzzles.index" className={buttonClass('secondary')}>
              {t('puzzles.backTo')}
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="score">
            <span className="score__count">{score}</span>
            <div>
              <strong>{t('puzzles.inARow')}</strong>
              {record > 0 && (
                <p className="small">
                  {t('puzzles.yourRecord')} : {record}
                </p>
              )}
            </div>
            {record > 0 && (
              <div className="score__bar">
                <ProgressBar
                  value={Math.min(score, record)}
                  max={record}
                  label={t('puzzles.yourRecord')}
                  tone="sun"
                />
              </div>
            )}
          </div>
          <h1>{puzzleGoal(puzzle, t)}</h1>
          <p>{t('puzzles.survivalFind')}</p>
          {failed && <p role="alert">{t('training.error')}</p>}
          <div className="focus__actions">
            <Button disabled={!pending || busy} onClick={validate}>
              {pending
                ? t('puzzles.play', { move: sanOf(position.fen, pending, locale) })
                : t('puzzles.playEmpty')}
            </Button>
          </div>
        </>
      )}
    </FocusLayout>
  )
}
