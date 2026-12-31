import './tag.css'

interface Props {
  tone: 'win' | 'loss' | 'draw' | 'premium' | 'current'
  children: string
}

export default function Tag({ tone, children }: Props) {
  return <span className={`tag tag--${tone}`}>{children}</span>
}
