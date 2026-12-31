import { useState } from 'react'
import { useT } from '~/lib/i18n'
import { post } from '~/lib/api'
import { urlFor } from '~/client'
import { router } from '@inertiajs/react'
import Board from '~/components/board'
import Button from '~/components/button'
import Verdict from '~/components/verdict'
import FocusLayout from '~/layouts/focus'
import type { Data } from '@generated/data'
import { Speech } from '~/components/trompelo'
import type { Step } from '~/components/step_bar'
import { useExercise } from '~/lib/use_exercise'
import type { AdversaryName } from '~/components/adversary'
import { explain, type Idea, sanOf, sideToMove } from '~/lib/chess'

interface Props {
  id: string
  adversary: AdversaryName
  exercises: Data.Exercise[]
}

interface Answer {
  correct: boolean
  done: boolean
  reply: string | null
  idea: Idea | null
  sameAsGame: boolean
}

interface Solution {
  square: string | null
  move: string
  idea: Idea | null
}

export default function Session({ id, adversary, exercises }: Props) {
  const { t, locale } = useT()
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      exercises.findIndex((item) => !item.solved)
    )
  )
  const [helped, setHelped] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [goesOn, setGoesOn] = useState(false)
  const exercise = exercises[index]
  const board = useExercise(exercise)
  const { pending, outcome, hint, position } = board
  const isTarget = exercise.type === 'target'
  const next = exercises[index + 1]
  const player = sideToMove(position.fen)

  const url = (action: 'answer' | 'hint' | 'solution') =>
    urlFor(`training.${action}`, { id, position: exercise.position })
  const name = (answer: string) =>
    answer.length === 2 ? answer : sanOf(position.fen, answer, locale)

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
      const result = await post<Answer>(url('answer'), { answer: pending })
      if (!result.correct) setHelped([...helped, index])
      if (result.reply) {
        setGoesOn(true)
        board.advance(pending, result.reply)
      } else {
        board.setOutcome({ ...result, answer: pending })
      }
    })

  const askHint = () =>
    send(async () => {
      const { square } = await post<{ square: string }>(url('hint'))
      setHelped([...helped, index])
      board.setHint(square)
    })

  const showSolution = () =>
    send(async () => {
      const { square, move, idea } = await post<Solution>(url('solution'))
      setHelped([...helped, index])
      board.setOutcome({ correct: true, answer: square ?? move, idea, isSolution: true })
    })

  function goOn() {
    if (!next) return router.visit(urlFor('training.summary', { id }))
    setIndex(index + 1)
    setGoesOn(false)
    board.reset(next)
  }

  const steps = exercises.map((_, position_): Step => {
    if (position_ === index) return 'current'
    if (position_ > index) return 'todo'
    return helped.includes(position_) ? 'bad' : 'good'
  })
  const topic = t(`adversary.${adversary}.topic`)

  return (
    <FocusLayout
      title={t('training.title')}
      quitTo="/aujourdhui"
      steps={steps}
      label={t(exercise.fromGame ? 'training.fromGame' : 'training.fromPuzzle', { topic })}
      board={
        <Board
          fen={board.fen}
          lastMove={board.lastMove}
          orientation={player}
          marks={board.marks}
          arrows={board.arrows}
          mode={outcome ? undefined : isTarget ? 'square' : 'move'}
          pending={outcome ? null : pending}
          onPick={board.setPending}
        />
      }
    >
      {outcome ? (
        <Result
          outcome={outcome}
          exercise={exercise}
          name={name(outcome.answer)}
          explanation={outcome.idea && explain(outcome.idea, t, locale)}
        />
      ) : (
        <Question type={exercise.type} player={player} goesOn={goesOn} hint={hint} />
      )}
      {failed && <p role="alert">{t('training.error')}</p>}

      <div className="focus__actions">
        {!outcome && (
          <>
            <Button disabled={!pending || busy} onClick={validate}>
              {pending
                ? t('training.validateMove', { move: name(pending) })
                : t('training.validate')}
            </Button>
            <Button tone="secondary" disabled={!!hint || busy} onClick={askHint}>
              {t('training.hint')}
            </Button>
          </>
        )}
        {outcome?.correct && (
          <Button onClick={goOn}>
            {t(
              !next
                ? 'training.finish'
                : isTarget && next.type === 'parry'
                  ? 'training.findParry'
                  : 'training.next'
            )}
          </Button>
        )}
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

interface QuestionProps {
  type: Data.Exercise['type']
  player: 'white' | 'black'
  goesOn: boolean
  hint: string | null
}

function Question({ type, player, goesOn, hint }: QuestionProps) {
  const { t } = useT()
  const isWhite = player === 'white'
  const side = t(isWhite ? 'training.bestWhite' : 'training.bestBlack')
  const [title, text] =
    type === 'target'
      ? [t(isWhite ? 'training.threatBlack' : 'training.threatWhite'), t('training.threatText')]
      : goesOn
        ? [t('training.goesOn'), t('training.goesOnText')]
        : type === 'parry'
          ? [t('training.parry'), t('training.parryText')]
          : [t('training.best'), side]

  return (
    <>
      <h1>{title}</h1>
      <p>{text}</p>
      {hint ? (
        <strong>{t('training.hinted', { square: hint })}</strong>
      ) : (
        <p className="small">{t('training.quiet')}</p>
      )}
      <p className="sr-only">{t('training.keyboard')}</p>
    </>
  )
}

interface ResultProps {
  outcome: NonNullable<ReturnType<typeof useExercise>['outcome']>
  exercise: Data.Exercise
  name: string
  explanation: string | null
}

function Result({ outcome, exercise, name, explanation }: ResultProps) {
  const { t } = useT()
  if (outcome.isSolution) {
    return (
      <>
        <h1>{t('training.solutionTitle', { move: name })}</h1>
        <Speech pose="explaining">{t('training.solutionSpeech')}</Speech>
        {explanation && <p>{explanation}</p>}
      </>
    )
  }
  if (outcome.correct) {
    return (
      <>
        <Verdict correct>
          {t(exercise.type === 'target' ? 'training.yesSquare' : 'training.yesMove', {
            move: name,
          })}
        </Verdict>
        <Speech pose="victory">
          {t(exercise.fromGame ? 'training.praiseGame' : 'training.praise')}
        </Speech>
        {explanation && <p>{explanation}</p>}
      </>
    )
  }
  const title = { target: 'training.noThreat', parry: 'training.noParry', best: 'training.noBest' }
  return (
    <>
      <Verdict correct={false}>
        {t(title[exercise.type] as 'training.noThreat', { move: name })}
      </Verdict>
      <Speech pose="explaining">
        {outcome.idea
          ? t('training.look', { piece: t(`thisPiece.${outcome.idea.piece}`) })
          : t('training.lookAgain')}
      </Speech>
      {explanation && (
        <p>
          {explanation} {outcome.sameAsGame && t('training.sameAsGame')}
        </p>
      )}
    </>
  )
}
