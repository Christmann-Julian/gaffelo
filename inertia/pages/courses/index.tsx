import './index.css'
import { useT } from '~/lib/i18n'
import Tag from '~/components/tag'
import Card from '~/components/card'
import Icon from '~/components/icon'
import { usePage } from '@inertiajs/react'
import Trompelo from '~/components/trompelo'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'
import ProgressBar from '~/components/progress_bar'
import SiteLayout, { Banner } from '~/layouts/site'
import type { AdversaryName } from '~/components/adversary'

type Course = {
  slug: string
  category: 'openings' | 'tactics' | 'strategy' | 'endgames'
  title: string
  minElo: number
  maxElo: number
  minutes: number
  isFree: boolean
  isOpen: boolean
  isDone: boolean
  progress: number
}

interface Props {
  courses: Course[]
  suggestion: { slug: string; adversary: AdversaryName; count: number; total: number } | null
}

const CATEGORIES = [
  ['openings', 'butter'],
  ['tactics', 'mint'],
  ['strategy', 'peach'],
  ['endgames', 'lavender'],
] as const

export default function Courses({ courses, suggestion }: Props) {
  const { t } = useT()
  const { user } = usePage().props
  const suggested = courses.find((course) => course.slug === suggestion?.slug)

  return (
    <SiteLayout title={t('courses.title')}>
      <Banner
        title={t('courses.title')}
        subtitle={t(user ? 'courses.intro' : 'courses.guestIntro')}
        figure={<Trompelo pose="welcome" />}
      />
      <div className="site__content wrap">
        {!user && (
          <Card tone="butter">
            <h2>{t('courses.oneFree')}</h2>
            <p>{t('courses.oneFreeText')}</p>
            <div className="row">
              <Link route="signup.create" className={buttonClass()}>
                {t('nav.signupFree')}
              </Link>
              <Link route="session.create" className="link">
                {t('nav.login')}
              </Link>
            </div>
          </Card>
        )}
        {suggestion && suggested && (
          <Card>
            <h2>{suggested.title}</h2>
            <p>
              {t('courses.suggested', {
                ...suggestion,
                name: t(`adversary.${suggestion.adversary}.name`),
              })}
            </p>
            {suggested.progress > 0 && (
              <ProgressBar value={suggested.progress} max={100} label={suggested.title} />
            )}
            <div className="row">
              <Link
                route="courses.show"
                routeParams={{ slug: suggested.slug }}
                className={buttonClass()}
              >
                {t(suggested.progress ? 'courses.resume' : 'courses.start', {
                  minutes: Math.ceil((suggested.minutes * (100 - suggested.progress)) / 100),
                })}
              </Link>
              <Link route="games.index" qs={{ filter: suggestion.adversary }} className="link">
                {t('gauge.seeGames', { count: suggestion.count })}
              </Link>
            </div>
          </Card>
        )}
        <div className="catalogue">
          {CATEGORIES.map(([category, tone]) => (
            <Card key={category} tone={tone}>
              <h2 className="catalogue__title">{t(`courses.${category}`)}</h2>
              <ul className="catalogue__list">
                {courses
                  .filter((course) => course.category === category)
                  .map((course) => (
                    <CourseRow key={course.slug} course={course} isGuest={!user} />
                  ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </SiteLayout>
  )
}

function CourseRow({ course, isGuest }: { course: Course; isGuest: boolean }) {
  const { t } = useT()
  const content = (
    <>
      <strong className="catalogue__name">{course.title}</strong>
      <span className="catalogue__details">
        {t('courses.details', { min: course.minElo, max: course.maxElo, minutes: course.minutes })}
      </span>
      <span className="catalogue__state">
        <CourseState course={course} />
      </span>
    </>
  )

  if (course.isOpen) {
    return (
      <li>
        <Link route="courses.show" routeParams={{ slug: course.slug }} className="catalogue__row">
          {content}
        </Link>
      </li>
    )
  }

  return (
    <li>
      <Link
        route={isGuest && course.isFree ? 'signup.create' : 'pricing'}
        className="catalogue__row"
      >
        {content}
      </Link>
    </li>
  )
}

function CourseState({ course }: { course: Course }) {
  const { t } = useT()

  if (!course.isOpen) {
    return course.isFree ? (
      <strong>{t('courses.freeAccount')}</strong>
    ) : (
      <Tag tone="premium">{t('courses.premium')}</Tag>
    )
  }

  if (course.isDone) {
    return (
      <strong className="catalogue__done">
        <Icon name="check" tone="good" />
        {t('courses.done')}
      </strong>
    )
  }

  if (!course.progress) return <strong>{t('courses.toStart')}</strong>

  return (
    <span className="catalogue__progress">
      <ProgressBar value={course.progress} max={100} label={course.title} />
      <strong>{t('courses.percent', { count: course.progress })}</strong>
    </span>
  )
}
