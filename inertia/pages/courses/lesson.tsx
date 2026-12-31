import { useState } from 'react'
import { useT } from '~/lib/i18n'
import { post } from '~/lib/api'
import { urlFor } from '~/client'
import Board from '~/components/board'
import Choices from '~/components/choices'
import SceneLayout from '~/layouts/scene'
import FocusLayout from '~/layouts/focus'
import Verdict from '~/components/verdict'
import { Speech } from '~/components/trompelo'
import { Link } from '@adonisjs/inertia/react'
import type { Step } from '~/components/step_bar'
import Button, { buttonClass } from '~/components/button'
import { play, sanOf, sideToMove, toMove } from '~/lib/chess'

type LessonStep = {
  fen: string
  lastMove: string | null
  arrow: string | null
  say: string
  question: string
  choices: string[]
}

interface Props {
  slug: string
  title: string
  category: 'openings' | 'tactics' | 'strategy' | 'endgames'
  minElo: number
  maxElo: number
  startAt: number
  steps: LessonStep[]
}

export default function Lesson(props: Props) {
  const { slug, title, category, minElo, maxElo, startAt, steps } = props
  const { t, locale } = useT()
  const [index, setIndex] = useState(startAt)
  const [choice, setChoice] = useState<string | null>(null)
  const [result, setResult] = useState<{ correct: boolean; explanation: string | null } | null>(
    null
  )
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const step = steps[index]

  if (!step) {
    return (
      <SceneLayout
        title={t('courses.finished')}
        pose="victory"
        speech={t('courses.finishedSpeech')}
      >
        <h1>{t('courses.finished')}</h1>
        <p>
          <strong>{title}.</strong> {t('courses.finishedText')}
        </p>
        <Link route="courses.index" className={buttonClass('primary', true)}>
          {t('courses.backTo')}
        </Link>
      </SceneLayout>
    )
  }

  async function validate() {
    setBusy(true)
    setFailed(false)
    try {
      setResult(await post(urlFor('courses.answer', { slug }), { step: index, answer: choice }))
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }

  function pick(move: string) {
    setChoice(move)
    setResult(null)
  }

  function goOn() {
    setIndex(index + 1)
    setChoice(null)
    setResult(null)
  }

  const progress = steps.map((_, position): Step => {
    if (position === index) return 'current'
    return position < index ? 'good' : 'todo'
  })
  const solved = !!result?.correct && !!choice
  const san = choice && sanOf(step.fen, choice, locale)

  return (
    <FocusLayout
      title={title}
      quitTo="/cours"
      steps={progress}
      label={t('courses.range', { category: t(`courses.${category}`), min: minElo, max: maxElo })}
      board={
        <Board
          fen={solved ? play(step.fen, choice) : step.fen}
          orientation={sideToMove(step.fen)}
          lastMove={solved ? choice : step.lastMove}
          marks={solved ? [{ square: toMove(choice).to, tone: 'good' }] : []}
          arrows={
            step.arrow && !solved
              ? [{ from: toMove(step.arrow).from, to: toMove(step.arrow).to, tone: 'bad' }]
              : []
          }
        />
      }
    >
      {solved ? (
        <>
          <Verdict correct>{t('training.yesMove', { move: san! })}</Verdict>
          <Speech pose="victory">{result.explanation!}</Speech>
        </>
      ) : (
        <>
          <h1>{title}</h1>
          <Speech pose="explaining">{step.say}</Speech>
          <Choices
            legend={step.question}
            name="answer"
            value={choice}
            onChange={pick}
            options={step.choices.map((move) => ({
              value: move,
              label: sanOf(step.fen, move, locale),
            }))}
            stacked
          />
          {result && <Verdict correct={false}>{t('training.noBest', { move: san! })}</Verdict>}
          {result && <p>{t('courses.again')}</p>}
        </>
      )}
      {failed && <p role="alert">{t('training.error')}</p>}
      <div className="focus__actions">
        {solved ? (
          <Button onClick={goOn}>{t('training.next')}</Button>
        ) : (
          <Button disabled={!choice || busy || !!result} onClick={validate}>
            {san ? t('training.validateMove', { move: san }) : t('training.validate')}
          </Button>
        )}
      </div>
    </FocusLayout>
  )
}
