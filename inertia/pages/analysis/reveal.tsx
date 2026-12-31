import './reveal.css'
import { useState } from 'react'
import { useT } from '~/lib/i18n'
import Gauge from '~/components/gauge'
import Flash from '~/components/flash'
import Header from '~/layouts/header'
import SceneLayout from '~/layouts/scene'
import { Head, usePage } from '@inertiajs/react'
import type { Data } from '@generated/data'
import Trompelo from '~/components/trompelo'
import { Link } from '@adonisjs/inertia/react'
import Landscape from '~/components/landscape'
import { openingFamily } from '~/lib/openings'
import { buttonClass } from '~/components/button'
import Adversary, { type AdversaryName } from '~/components/adversary'

const FIRST_GAMES = 3
const MINIMUM_GAMES = 10

interface Props {
  adversary: AdversaryName | null
  count: number
  total: number
  games: Data.Game[]
}

export default function Reveal({ adversary, count, total, games }: Props) {
  const { t, locale, day } = useT()
  const { user } = usePage().props
  const [showAll, setShowAll] = useState(false)

  if (!adversary) {
    return (
      <SceneLayout title={t('reveal.pageTitle')} pose="cheering" weather="meadow">
        <h1>{t('reveal.calm')}</h1>
        <p>{t(total < MINIMUM_GAMES ? 'reveal.calmFew' : 'reveal.calmText', { total })}</p>
        <Link route="puzzles.play" className={buttonClass('primary', true)}>
          {t('reveal.calmPuzzles')}
        </Link>
      </SceneLayout>
    )
  }

  const shown = showAll ? games : games.slice(0, FIRST_GAMES)
  return (
    <div className="reveal">
      <Head title={t('reveal.pageTitle')} />
      <Header bare />
      <div className="reveal__scenery">
        <Landscape weather="night" />
      </div>
      <main className="reveal__inner wrap">
        <div className="reveal__stage">
          <div className="reveal__adversary">
            <Adversary name={adversary} />
          </div>
          <div className="reveal__trompelo">
            <Trompelo pose="surprised" />
          </div>
        </div>
        <section className="reveal__card">
          <div>
            <strong>{t('reveal.label')}</strong>
            <h1>{t(`adversary.${adversary}.name`)}</h1>
          </div>
          <p>
            {t(`adversary.${adversary}.reveal`)}{' '}
            {t(`adversary.${adversary}.state`, { count, total })}
          </p>
          <Gauge count={count} total={total} />
          <ul className="reveal__games">
            {shown.map((game) => (
              <li key={game.id} className="reveal__game">
                <strong>{t('reveal.against', { name: game.opponentName })}</strong>
                <span className="reveal__opening">{openingFamily(game.openingName, locale)}</span>
                <span className="reveal__date">{day(game.playedAt)}</span>
              </li>
            ))}
          </ul>
          {!showAll && games.length > FIRST_GAMES && (
            <button type="button" className="link" onClick={() => setShowAll(true)}>
              {t('gauge.seeGames', { count: games.length })}
            </button>
          )}
          <Link route={user ? 'today' : 'signup.create'} className={buttonClass('primary', true)}>
            {t('reveal.challenge')}
          </Link>
          <p className="small">{t(user ? 'reveal.userNote' : 'reveal.guestNote')}</p>
        </section>
      </main>
      <Flash />
    </div>
  )
}
