import { useT } from '~/lib/i18n'
import Gauge from '~/components/gauge'
import SceneLayout from '~/layouts/scene'
import { Link } from '@adonisjs/inertia/react'
import { buttonClass } from '~/components/button'
import Adversary, { type AdversaryName } from '~/components/adversary'

interface Props {
  adversary: AdversaryName
  start: number | null
  count: number
  total: number
  trophy: 'first_win' | 'fine_catch' | 'good_eye' | null
  canChoose: boolean
}

export default function Victory({ adversary, start, count, total, trophy, canChoose }: Props) {
  const { t } = useT()

  return (
    <SceneLayout
      title={t(`adversary.${adversary}.defeated`)}
      pose="crowned"
      speech={t('victory.speech')}
      extra={<Adversary name={adversary} />}
    >
      <h1>{t(`adversary.${adversary}.defeated`)}</h1>
      <p>{t(`adversary.${adversary}.before`, { start: start ?? count, count, total })}</p>
      <Gauge start={start} count={count} total={total} />
      {trophy && (
        <p>
          <strong>{t('victory.trophy')}</strong> {t(`progress.${trophy}`)}
        </p>
      )}
      <p>{t(canChoose ? 'victory.premium' : 'victory.free')}</p>
      <div className="focus__actions">
        <Link route={canChoose ? 'progress.show' : 'puzzles.index'} className={buttonClass()}>
          {t(canChoose ? 'victory.next' : 'training.puzzles')}
        </Link>
        {!canChoose && (
          <Link route="pricing" className={buttonClass('secondary')}>
            {t('progress.discover')}
          </Link>
        )}
      </div>
    </SceneLayout>
  )
}
