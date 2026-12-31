import './icon.css'

const PATHS = {
  check: 'M5 12.5 10 17.5 19.5 7',
  cross: 'M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  sync: 'M19 8a8 8 0 0 0-14.5 2M5 16a8 8 0 0 0 14.5-2M19 3.5V8h-4.5M5 20.5V16h4.5',
}

interface Props {
  name: keyof typeof PATHS
  tone?: 'good' | 'bad'
}

export default function Icon({ name, tone }: Props) {
  return (
    <svg className={`icon ${tone ? `icon--${tone}` : ''}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
