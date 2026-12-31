import './progress.css'
import { useT } from '~/lib/i18n'
import Tag from '~/components/tag'
import Card from '~/components/card'
import Icon from '~/components/icon'
import Gauge from '~/components/gauge'
import Trompelo from '~/components/trompelo'
import SiteLayout, { Banner } from '~/layouts/site'
import { Form, Link } from '@adonisjs/inertia/react'
import Button, { buttonClass } from '~/components/button'
import Adversary, { type AdversaryName } from '~/components/adversary'

const THREATS_FOR_TROPHY = 5

type Opponent = {
  adversary: AdversaryName
  status: 'waiting' | 'current' | 'defeated'
  start: number | null
  count: number
  total: number
  isCalm: boolean
}

interface Props {
  canChoose: boolean
  adversaries: Opponent[]
  week: number[]
  weeklyGoal: number
  trophies: ('first_win' | 'good_eye' | 'fine_catch')[]
  parried: number
  defeated: AdversaryName[]
  history: { id: string; adversary: AdversaryName; firstTry: number; finishedAt: string }[]
}

const ORDER = { current: 0, waiting: 1, defeated: 2 }

export default function Progress(props: Props) {
  const { t, day } = useT()
  const { canChoose, week, weeklyGoal, trophies, parried, defeated, history } = props
  const adversaries = [...props.adversaries].sort(
    (a, b) => ORDER[a.status] - ORDER[b.status] || b.count - a.count
  )
  const current = adversaries.find((item) => item.status === 'current')
  const left = weeklyGoal - week.length

  const intro = !adversaries.length
    ? t('progress.empty')
    : canChoose
      ? t('progress.premium')
      : current && t('progress.free', { name: t(`adversary.${current.adversary}.name`) })

  const trophyList = [
    {
      id: 'first_win' as const,
      done: t('progress.firstWinDone', {
        name: defeated.length ? t(`adversary.${defeated[0]}.name`) : '',
      }),
      todo: t('progress.firstWinTodo'),
    },
    {
      id: 'good_eye' as const,
      done: t('progress.goodEyeDone'),
      todo: t('progress.goodEyeTodo', { count: Math.max(1, THREATS_FOR_TROPHY - parried) }),
    },
    {
      id: 'fine_catch' as const,
      done: t('progress.fineCatchDone'),
      todo: t('progress.fineCatchTodo'),
    },
  ]

  return (
    <SiteLayout title={t('progress.title')}>
      <Banner
        title={t('progress.title')}
        subtitle={intro}
        figure={current ? <Adversary name={current.adversary} /> : <Trompelo pose="welcome" />}
      />
      <div className="site__content wrap">
        {!adversaries.length && (
          <Card>
            <Link route="onboarding.link" className={buttonClass()}>
              {t('auth.linkGames')}
            </Link>
          </Card>
        )}
        <ul className="opponents">
          {adversaries.map((item) => (
            <OpponentCard key={item.adversary} opponent={item} canChoose={canChoose} />
          ))}
        </ul>

        {!canChoose && (
          <Card tone="lavender">
            <h2 className="progress__title">{t('progress.choose')}</h2>
            <p>{t('progress.chooseText')}</p>
            <Link route="pricing" className={buttonClass('secondary')}>
              {t('progress.discover')}
            </Link>
          </Card>
        )}

        <div className="progress__columns">
          <Card>
            <h2 className="progress__title">
              {t('today.week', { count: week.length, goal: weeklyGoal })}
            </h2>
            <ul className="milestones">
              {week.map((count, index) => (
                <Milestone
                  key={index}
                  tone="done"
                  title={t('progress.session', { count: index + 1 })}
                  text={t('progress.sessionText', { count })}
                />
              ))}
              {left > 0 && (
                <Milestone
                  number={week.length + 1}
                  title={t('progress.session', { count: week.length + 1 })}
                  text={t('progress.toGo', { count: left })}
                />
              )}
            </ul>
          </Card>
          <Card>
            <h2 className="progress__title">{t('progress.trophies')}</h2>
            <ul className="milestones">
              {trophyList.map((trophy, index) => {
                const isWon = trophies.includes(trophy.id)
                return (
                  <Milestone
                    key={trophy.id}
                    tone={isWon ? 'trophy' : undefined}
                    number={index + 1}
                    title={t(`progress.${trophy.id}`)}
                    text={isWon ? trophy.done : trophy.todo}
                  />
                )
              })}
            </ul>
          </Card>
        </div>

        <Card>
          <h2 className="progress__title">{t('progress.history')}</h2>
          {!canChoose && <p className="small">{t('progress.historyFree')}</p>}
          {!history.length && <p>{t('progress.noHistory')}</p>}
          <ul className="milestones">
            {history.map((session) => (
              <li key={session.id}>
                <Link
                  route="training.summary"
                  routeParams={{ id: session.id }}
                  className="milestones__item"
                >
                  <strong>{day(session.finishedAt)}</strong>
                  <span className="milestones__text">
                    {t(`adversary.${session.adversary}.name`)}
                  </span>
                  <strong>{t('training.outOf', { count: session.firstTry, total: 10 })}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </SiteLayout>
  )
}

function OpponentCard({ opponent, canChoose }: { opponent: Opponent; canChoose: boolean }) {
  const { t } = useT()
  const { adversary, status, start, count, total, isCalm } = opponent

  return (
    <li className={`opponents__item ${status === 'current' ? 'opponents__item--current' : ''}`}>
      <div className="opponents__face">
        <Adversary name={adversary} />
      </div>
      <div className="opponents__body">
        <div className="opponents__head">
          <h3>{t(`adversary.${adversary}.name`)}</h3>
          {status === 'current' && <Tag tone="current">{t('progress.current')}</Tag>}
        </div>
        <p className="small">{t(`adversary.${adversary}.short`)}</p>
        <Gauge start={start} count={count} total={total} />
        {status === 'current' && (
          <Link route="today" className={buttonClass('primary', true)}>
            {t('progress.continue')}
          </Link>
        )}
        {status === 'defeated' && (
          <strong className="opponents__state">
            <Icon name="check" tone="good" />
            {t(`adversary.${adversary}.beaten`)}
          </strong>
        )}
        {status === 'waiting' && isCalm && (
          <strong className="opponents__state">{t('progress.calm')}</strong>
        )}
        {status === 'waiting' && !isCalm && !canChoose && (
          <span>
            <Tag tone="premium">{t('progress.withPremium')}</Tag>
          </span>
        )}
        {status === 'waiting' && !isCalm && canChoose && (
          <Form route="progress.face">
            {({ processing }) => (
              <>
                <input type="hidden" name="adversary" value={adversary} />
                <Button type="submit" tone="secondary" wide disabled={processing}>
                  {t('progress.face')}
                </Button>
              </>
            )}
          </Form>
        )}
      </div>
    </li>
  )
}

interface MilestoneProps {
  tone?: 'done' | 'trophy'
  number?: number
  title: string
  text: string
}

function Milestone({ tone, number, title, text }: MilestoneProps) {
  return (
    <li className="milestones__item">
      <span className={`milestones__badge ${tone ? `milestones__badge--${tone}` : ''}`}>
        {tone ? <Icon name="check" /> : number}
      </span>
      <div>
        <strong>{title}</strong>
        <p className="small">{text}</p>
      </div>
    </li>
  )
}
