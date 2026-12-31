import './summary.css'
import { useT } from '~/lib/i18n'
import Card from '~/components/card'
import Stats from '~/components/stats'
import Board from '~/components/board'
import SceneLayout from '~/layouts/scene'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'
import type { AdversaryName } from '~/components/adversary'
import { explain, type Idea, localSan, play, sideToMove, toMove } from '~/lib/chess'

interface Props {
  adversary: AdversaryName
  firstTry: number
  total: number
  step: number
  steps: number
  week: { done: number; goal: number }
  gauge: { count: number; total: number }
  lesson: {
    fen: string
    lastMove: string | null
    move: string
    san: string
    idea: Idea | null
  } | null
}

export default function Summary(props: Props) {
  const { adversary, firstTry, total, step, steps, week, gauge, lesson } = props
  const { t, locale } = useT()
  const name = t(`adversary.${adversary}.name`)
  const outOf = (count: number, max: number) => t('training.outOf', { count, total: max })

  return (
    <>
      <SceneLayout
        title={t('training.over')}
        pose="victory"
        speech={t(week.done === week.goal ? 'training.speechGoal' : 'training.speechDone')}
      >
        <h1>{t('training.over')}</h1>
        <Stats
          items={[
            { label: t('training.firstTry'), value: outOf(firstTry, total) },
            { label: t('training.steps', { name }), value: outOf(step, steps) },
            { label: t('training.week'), value: outOf(week.done, week.goal) },
          ]}
        />
        <p className="small">
          <strong>{t('training.stays', { name, ...gauge })}</strong>{' '}
          {t(`adversary.${adversary}.recede`)}
        </p>
        <Link route="today" className={buttonClass('primary', true)}>
          {t('training.back')}
        </Link>
      </SceneLayout>
      {lesson && (
        <section className="lesson wrap">
          <Card>
            <div className="lesson__inner">
              <Board
                fen={play(lesson.fen, lesson.move)}
                orientation={sideToMove(lesson.fen)}
                lastMove={lesson.move}
                marks={[{ square: toMove(lesson.move).to, tone: 'good' }]}
              />
              <div className="lesson__text">
                <h2>{t('training.remember')}</h2>
                <p>{t('training.rememberMove', { move: localSan(lesson.san, locale) })}</p>
                {lesson.idea && lesson.idea.kind !== 'quiet' && (
                  <p>{explain(lesson.idea, t, locale)}</p>
                )}
              </div>
            </div>
          </Card>
        </section>
      )}
    </>
  )
}
