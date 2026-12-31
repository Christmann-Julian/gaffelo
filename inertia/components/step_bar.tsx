import './step_bar.css'

export type Step = 'todo' | 'current' | 'good' | 'bad'

export default function StepBar({ steps }: { steps: Step[] }) {
  const current = steps.indexOf('current')
  const position = current === -1 ? steps.length : current + 1

  return (
    <div className="step-bar">
      <div className="step-bar__steps" aria-hidden="true">
        {steps.map((step, index) => (
          <span key={index} className={`step-bar__step step-bar__step--${step}`} />
        ))}
      </div>
      <span className="step-bar__count">
        {position} / {steps.length}
      </span>
    </div>
  )
}
