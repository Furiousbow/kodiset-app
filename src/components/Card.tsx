import type { ReactNode } from 'react'
import './Card.css'

interface CardProps {
  title?: string
  eyebrow?: string
  highlight?: boolean
  className?: string
  children: ReactNode
}

export function Card({ title, eyebrow, highlight = false, className = '', children }: CardProps) {
  const classes = ['card', highlight ? 'card-highlight' : '', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && <h2 className="card-title">{title}</h2>}
      {children}
    </div>
  )
}
