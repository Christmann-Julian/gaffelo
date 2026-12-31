import './choices.css'

interface Props<T extends string> {
  legend: string
  name: string
  options: { value: T; label: string }[]
  value: T | null
  onChange: (value: T) => void
  stacked?: boolean
}

export default function Choices<T extends string>(props: Props<T>) {
  const { legend, name, options, value, onChange, stacked } = props

  return (
    <fieldset className="choices">
      <legend className="choices__legend">{legend}</legend>
      <div className={`choices__list ${stacked ? 'choices__list--stacked' : ''}`}>
        {options.map((option) => (
          <label key={option.value} className="choices__option">
            <input
              type="radio"
              className="choices__input"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
