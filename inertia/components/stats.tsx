import './stats.css'

export default function Stats({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <dl className="stats">
      {items.map((item) => (
        <div key={item.label} className="stats__item">
          <dt>{item.label}</dt>
          <dd className="stats__value">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
