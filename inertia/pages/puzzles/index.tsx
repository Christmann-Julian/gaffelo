import './index.css'
import { useState } from 'react'
import { useT } from '~/lib/i18n'
import Card from '~/components/card'
import Board from '~/components/board'
import { sideToMove } from '~/lib/chess'
import { usePage } from '@inertiajs/react'
import { puzzleGoal } from '~/lib/puzzle'
import Filters from '~/components/filters'
import type { Data } from '@generated/data'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'
import SiteLayout, { Banner } from '~/layouts/site'
import Adversary, { type AdversaryName } from '~/components/adversary'

const THEMES = [
  'fork',
  'pin',
  'skewer',
  'mateIn1',
  'mateIn2',
  'discoveredAttack',
  'rookEndgame',
  'hangingPiece',
] as const

interface Props {
  preview: Data.Puzzle | null
  suggestion: { adversary: AdversaryName; count: number; total: number } | null
  record: number | null
}

export default function Puzzles({ preview, suggestion, record }: Props) {
  const { t } = useT()
  const { user } = usePage().props
  const [level, setLevel] = useState<'easy' | 'medium' | 'hard'>('medium')

  const title = suggestion
    ? t('puzzles.fiveFor', { name: t(`adversary.${suggestion.adversary}.name`) })
    : t(user ? 'puzzles.five' : 'puzzles.first')

  return (
    <SiteLayout title={t('puzzles.title')}>
      <Banner
        title={t('puzzles.title')}
        subtitle={t(user ? 'puzzles.intro' : 'puzzles.guestIntro')}
        figure={<Adversary name={suggestion?.adversary ?? 'fork'} />}
      />
      <div className="site__content wrap">
        {preview && (
          <Card>
            <div className="series">
              <Board
                fen={preview.fen}
                orientation={sideToMove(preview.fen)}
                lastMove={preview.lastMove}
              />
              <div className="series__text">
                <h2>{title}</h2>
                <p>
                  {suggestion && t('puzzles.fiveText', suggestion)} {puzzleGoal(preview, t)}.{' '}
                  {!user && t('puzzles.firstText')}
                </p>
                {suggestion && (
                  <Link route="games.index" qs={{ filter: suggestion.adversary }} className="link">
                    {t('gauge.seeGames', { count: suggestion.count })}
                  </Link>
                )}
                <Link route="puzzles.play" className={buttonClass()}>
                  {t('puzzles.solve')}
                </Link>
              </div>
            </div>
          </Card>
        )}

        {user && (
          <Card tone="night">
            <div className="survival-card">
              <div className="survival-card__faces">
                <Adversary name="fork" />
                <Adversary name="fog" />
                <Adversary name="nibbler" />
              </div>
              <div className="survival-card__text">
                <h2>{t('puzzles.survival')}</h2>
                <p className="small">{t('puzzles.survivalText')}</p>
                {!!record && (
                  <strong className="survival-card__record">
                    {t('puzzles.record', { count: record })}
                  </strong>
                )}
              </div>
              <Link route="survival.store" as="button" className={buttonClass('light')}>
                {t('puzzles.try')}
              </Link>
            </div>
          </Card>
        )}

        <Card>
          <div className="themes__head">
            <h2>{t('puzzles.choose')}</h2>
            <Filters
              label={t('puzzles.level')}
              value={level}
              onChange={setLevel}
              options={[
                { value: 'easy', label: t('puzzles.easy') },
                { value: 'medium', label: t(user ? 'puzzles.myLevel' : 'puzzles.medium') },
                { value: 'hard', label: t('puzzles.hard') },
              ]}
            />
          </div>
          <ul className="themes">
            {THEMES.map((theme) => (
              <li key={theme}>
                <Link route="puzzles.play" qs={{ theme, level }} className="themes__link">
                  {t(`puzzles.theme.${theme}`)}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        {!user && (
          <Card tone="butter">
            <h2>{t('puzzles.want')}</h2>
            <p>{t('puzzles.wantText')}</p>
            <div className="row">
              <Link route="signup.create" className={buttonClass('secondary')}>
                {t('nav.signupFree')}
              </Link>
              <Link route="session.create" className="link">
                {t('nav.login')}
              </Link>
            </div>
          </Card>
        )}
      </div>
    </SiteLayout>
  )
}
