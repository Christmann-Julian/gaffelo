import './check_list.css'
import Icon from '~/components/icon'

export default function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="check-list">
      {items.map((item) => (
        <li key={item} className="check-list__item">
          <Icon name="check" tone="good" />
          {item}
        </li>
      ))}
    </ul>
  )
}
