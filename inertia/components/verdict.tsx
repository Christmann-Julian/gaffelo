import './verdict.css'
import Icon from '~/components/icon'
import { useT } from '~/lib/i18n'

export default function Verdict({ correct, children }: { correct: boolean; children: string }) {
  const { t } = useT()

  return (
    <div className="verdict">
      <span className={`verdict__badge verdict__badge--${correct ? 'good' : 'bad'}`}>
        <Icon name={correct ? 'check' : 'cross'} />
        <span className="sr-only">{t(correct ? 'answer.good' : 'answer.bad')}</span>
      </span>
      <h1 className="verdict__title">{children}</h1>
    </div>
  )
}
