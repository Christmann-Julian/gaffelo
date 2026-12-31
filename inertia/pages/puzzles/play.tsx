import { useState } from 'react'
import { useT } from '~/lib/i18n'
import { post } from '~/lib/api'
import { urlFor } from '~/client'
import { router } from '@inertiajs/react'
import Board from '~/components/board'
import { puzzleGoal } from '~/lib/puzzle'
import Verdict from '~/components/verdict'
import SceneLayout from '~/layouts/scene'
import FocusLayout from '~/layouts/focus'
import type { Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'
import { Speech } from '~/components/trompelo'
import type { Step } from '~/components/step_bar'
import { useExercise } from '~/lib/use_exercise'
import Button, { buttonClass } from '~/components/button'
import { explain, type Idea, sanOf, sideToMove } from '~/lib/chess'

interface Answer {
  correct: boolean
  done: boolean
  reply: string | null
  idea: Idea | null
}

type Theme =
  | 'fork'
  | 'pin'
  | 'skewer'
  | 'mateIn1'
  | 'mateIn2'
  | 'discoveredAttack'
  | 'rookEndgame'
  | 'hangingPiece'

interface Props {
  puzzles: Data.Puzzle[]
  theme: Theme | null
}

export default function Play({ puzzles, theme }: Props) {
  const { t } = useT()

  if (puzzles.length) {
    return <Series key={puzzles[0].id} puzzles={puzzles} theme={theme} />
  }

  return (
    <SceneLayout title={t('puzzles.title')} pose="thinking">
      <h1>{t('puzzles.none')}</h1>
      <p>{t('puzzles.noneText')}</p>
      <Link route="puzzles.index" className={buttonClass('primary', true)}>
        {t('puzzles.backTo')}
      </Link>
    </SceneLayout>
  )
}

function Series({ puzzles, theme }: Props) {
  const { t, locale } = useT()
  const [results, setResults] = useState<boolean[]>([])
  const [index, setIndex] = useState(0)
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const puzzle = puzzles[index]
  const board = useExercise(puzzle ?? puzzles[0])
  const { pending, outcome, position } = board
  const isFirst = results.length === index

  if (!puzzle) {
    return (
      <SceneLayout
        title={t('puzzles.seriesDone')}
        pose="victory"
        speech={t('puzzles.seriesSpeech')}
      >
        <h1>{t('puzzles.seriesDone')}</h1>
        <p>
          {t('puzzles.seriesText', {
            count: results.filter(Boolean).length,
            total: puzzles.length,
          })}
        </p>
        <Button wide onClick={() => router.reload()}>
          {t('puzzles.again')}
        </Button>
        <Link route="puzzles.index" className={buttonClass('secondary', true)}>
          {t('puzzles.backTo')}
        </Link>
      </SceneLayout>
    )
  }

  async function send(request: () => Promise<void>) {
    setBusy(true)
    setFailed(false)
    try {
      await request()
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }

  const validate = () =>
    send(async () => {
      if (!pending) return
      const result = await post<Answer>(urlFor('puzzles.answer', { id: puzzle.id }), {
        answer: pending,
        step,
        first: isFirst,
      })
      if (isFirst && (!result.correct || result.done)) setResults([...results, result.correct])
      if (result.reply) {
        setStep(step + 2)
        board.advance(pending, result.reply)
      } else {
        board.setOutcome({ ...result, answer: pending })
      }
    })

  const showSolution = () =>
    send(async () => {
      const { move, idea } = await post<{ move: string; idea: Idea | null }>(
        urlFor('puzzles.solution', { id: puzzle.id }),
        { step }
      )
      board.setOutcome({ correct: true, answer: move, idea, isSolution: true })
    })

  function goOn() {
    const next = puzzles[index + 1]
    setIndex(index + 1)
    setStep(0)
    if (next) board.reset(next)
  }

  const steps = puzzles.map((_, position_): Step => {
    if (position_ === index) return 'current'
    if (position_ > index) return 'todo'
    return results[position_] ? 'good' : 'bad'
  })
  const name = (move: string) => sanOf(position.fen, move, locale)
  const explanation = outcome?.idea && explain(outcome.idea, t, locale)

  return (
    <FocusLayout
      title={t('puzzles.title')}
      quitTo="/puzzles"
      steps={steps}
      label={theme ? t(`puzzles.theme.${theme}`) : t('puzzles.chosen')}
      board={
        <Board
          fen={board.fen}
          lastMove={board.lastMove}
          orientation={sideToMove(position.fen)}
          marks={board.marks}
          arrows={board.arrows}
          mode={outcome ? undefined : 'move'}
          pending={outcome ? null : pending}
          onPick={board.setPending}
        />
      }
    >
      {!outcome && (
        <>
          <h1>{step ? t('training.goesOn') : puzzleGoal(puzzle, t)}</h1>
          <p>{t(step ? 'training.goesOnText' : 'puzzles.find')}</p>
        </>
      )}
      {outcome?.isSolution && (
        <>
          <h1>{t('training.solutionTitle', { move: name(outcome.answer) })}</h1>
          <Speech pose="explaining">{t('training.solutionSpeech')}</Speech>
        </>
      )}
      {outcome && !outcome.isSolution && (
        <>
          <Verdict correct={outcome.correct}>
            {t(outcome.correct ? 'training.yesMove' : 'training.noBest', {
              move: name(outcome.answer),
            })}
          </Verdict>
          <Speech pose={outcome.correct ? 'victory' : 'explaining'}>
            {t(outcome.correct ? 'training.praise' : 'training.lookAgain')}
          </Speech>
        </>
      )}
      {explanation && <p>{explanation}</p>}
      {failed && <p role="alert">{t('training.error')}</p>}

      <div className="focus__actions">
        {!outcome && (
          <Button disabled={!pending || busy} onClick={validate}>
            {pending ? t('training.validateMove', { move: name(pending) }) : t('training.validate')}
          </Button>
        )}
        {outcome?.correct && <Button onClick={goOn}>{t('training.next')}</Button>}
        {outcome && !outcome.correct && (
          <>
            <Button onClick={() => board.reset()}>{t('training.retry')}</Button>
            <Button tone="secondary" disabled={busy} onClick={showSolution}>
              {t('training.solution')}
            </Button>
          </>
        )}
      </div>
    </FocusLayout>
  )
}
