import './index.css'
import { useState } from 'react'
import { localPath } from '~/client'
import { useT } from '~/lib/i18n'
import Tag from '~/components/tag'
import Card from '~/components/card'
import Icon from '~/components/icon'
import Filters from '~/components/filters'
import Choices from '~/components/choices'
import Trompelo from '~/components/trompelo'
import type { Data } from '@generated/data'
import { router, usePoll } from '@inertiajs/react'
import SiteLayout, { Banner } from '~/layouts/site'
import { Form, Link } from '@adonisjs/inertia/react'
import Button, { buttonClass } from '~/components/button'
import { usePolling } from '~/lib/use_polling'
import { openingFamily } from '~/lib/openings'
import type { AdversaryName } from '~/components/adversary'

const REFRESH = 4000

interface Props {
  games: Data.Game[]
  total: number
  page: number
  hasMore: boolean
  filter: 'all' | 'losses' | AdversaryName
  opening: string | null
  opponent: AdversaryName | null
  profiles: { platform: 'lichess' | 'chess_com'; lastSyncedAt: string | null }[]
  isSyncing: boolean
  quota: { used: number; limit: number } | null
}

export default function Games(props: Props) {
  const { t, locale, day } = useT()
  const { games, total, page, filter, opening, opponent, quota, isSyncing } = props
  const [pasting, setPasting] = useState(false)
  const { start, stop } = usePoll(REFRESH, {}, { autoStart: false })
  usePolling(isSyncing, start, stop)
  const adversary = filter !== 'all' && filter !== 'losses' ? filter : opponent
  const options = [
    { value: 'all', label: t('games.all') },
    ...(adversary
      ? [
          {
            value: adversary,
            label: t('games.with', { name: t(`adversary.${adversary}.name`) }),
          },
        ]
      : []),
    { value: 'losses', label: t('games.losses') },
  ] as { value: Props['filter']; label: string }[]

  const synced = props.profiles.map((profile) => profile.lastSyncedAt).filter(Boolean)
  const latest = synced.sort().at(-1)
  const subtitle = [
    t('games.read', { count: total }),
    latest && t('games.synced', { date: day(latest, { hour: '2-digit', minute: '2-digit' }) }),
  ]
  const pageQuery = (number: number) => ({
    filter,
    ...(opening ? { opening } : {}),
    page: number,
  })

  return (
    <SiteLayout title={t('games.title')}>
      <Banner
        title={t('games.title')}
        subtitle={subtitle.filter(Boolean).join(' ')}
        figure={<Trompelo pose="thinking" />}
      />
      <div className="site__content wrap">
        <Card>
          <div className="games__tools">
            <Filters
              label={t('nav.games')}
              options={options}
              value={filter}
              onChange={(value) =>
                router.get(localPath('/analyse'), value === 'all' ? {} : { filter: value })
              }
            />
            <div className="games__actions">
              <Button tone="secondary" aria-expanded={pasting} onClick={() => setPasting(!pasting)}>
                {t('games.paste')}
              </Button>
              <Form route="games.sync">
                {({ processing }) => (
                  <Button type="submit" wide disabled={processing || isSyncing}>
                    <Icon name="sync" />
                    {t('games.sync')}
                  </Button>
                )}
              </Form>
            </div>
          </div>
          {pasting && <PasteForm onDone={() => setPasting(false)} />}
          {isSyncing && (
            <strong className="small" role="status">
              {t('games.syncing')}
            </strong>
          )}
          {quota && (
            <p className="small">
              <strong>{t('games.quota', { count: quota.used, limit: quota.limit })}</strong>{' '}
              {t('games.quotaPremium')}
            </p>
          )}
          {opening && (
            <p className="row small">
              <strong>{t('games.opening', { name: openingFamily(opening, locale) })}</strong>
              <Link route="games.index" className="link">
                {t('games.clear')}
              </Link>
            </p>
          )}

          <div className="games__head" aria-hidden="true">
            <span>{t('games.opponent')}</span>
            <span>{t('games.color')}</span>
            <span>{t('games.result')}</span>
            <span>{t('games.openingColumn')}</span>
            <span>{t('games.date')}</span>
            <span>{t('games.errors')}</span>
          </div>
          <ul className="games">
            {games.map((game) => (
              <GameRow key={game.id} game={game} />
            ))}
          </ul>
          {!games.length && <p>{t('games.none')}</p>}

          <div className="row">
            {page > 1 && (
              <Link
                route="games.index"
                qs={pageQuery(page - 1)}
                className={buttonClass('secondary')}
              >
                {t('games.previous')}
              </Link>
            )}
            {props.hasMore && (
              <Link
                route="games.index"
                qs={pageQuery(page + 1)}
                className={buttonClass('secondary')}
              >
                {t('games.more')}
              </Link>
            )}
          </div>
        </Card>
      </div>
    </SiteLayout>
  )
}

function GameRow({ game }: { game: Data.Game }) {
  const { t, locale, day } = useT()
  const content = (
    <>
      <strong className="games__name">{game.opponentName}</strong>
      <span className={`games__color games__color--${game.color}`}>
        {t(game.color === 'white' ? 'games.whiteShort' : 'games.blackShort')}
      </span>
      <span className="games__result">
        <Tag tone={game.result}>{t(`games.${game.result}`)}</Tag>
      </span>
      <span className="games__opening">{openingFamily(game.openingName, locale)}</span>
      <span className="games__date">{day(game.playedAt)}</span>
      <strong className="games__errors">
        {game.status === 'done'
          ? t('games.errorCount', { count: game.errorCount })
          : t(game.status === 'pending' ? 'games.pending' : 'games.failed')}
      </strong>
    </>
  )

  return (
    <li>
      {game.status === 'done' ? (
        <Link route="games.show" routeParams={{ id: game.id }} className="games__row">
          {content}
        </Link>
      ) : (
        <div className="games__row">{content}</div>
      )}
    </li>
  )
}

function PasteForm({ onDone }: { onDone: () => void }) {
  const { t } = useT()
  const [color, setColor] = useState<'white' | 'black'>('white')

  return (
    <Form route="games.paste" className="form" onSuccess={onDone}>
      {({ errors, processing }) => (
        <>
          <div className="field">
            <label className="field__label" htmlFor="pgn">
              {t('games.pgn')}
            </label>
            <textarea id="pgn" name="pgn" className="games__pgn" rows={5} required />
            <p className={errors.pgn ? 'field__error' : 'field__note'}>
              {errors.pgn ?? t('games.pgnNote')}
            </p>
          </div>
          <Choices
            legend={t('games.side')}
            name="color"
            value={color}
            onChange={setColor}
            options={[
              { value: 'white', label: t('games.white') },
              { value: 'black', label: t('games.black') },
            ]}
          />
          <Button type="submit" disabled={processing}>
            {t('games.review')}
          </Button>
        </>
      )}
    </Form>
  )
}
