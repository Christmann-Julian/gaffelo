import './card.css'
import type { ReactNode } from 'react'

interface Props {
  tone?: 'white' | 'butter' | 'lavender' | 'peach' | 'mint' | 'night'
  children: ReactNode
}

export default function Card({ tone = 'white', children }: Props) {
  return <section className={`card card--${tone}`}>{children}</section>
}
