import type { ReactNode, Ref } from 'react'
import './Card.css'

interface CardProps {
  title?: string
  eyebrow?: string
  highlight?: boolean
  headingAs?: 'h1' | 'h2'
  titleRef?: Ref<HTMLHeadingElement>
  className?: string
  children: ReactNode
}

export function Card({
  title,
  eyebrow,
  highlight = false,
  headingAs = 'h2',
  titleRef,
  className = '',
  children,
}: CardProps) {
  const classes = ['card', highlight ? 'card-highlight' : '', className].filter(Boolean).join(' ')
  const HeadingTag = headingAs

  return (
    <div className={classes}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && (
        <HeadingTag ref={titleRef} tabIndex={titleRef ? -1 : undefined} className="card-title">
          {title}
        </HeadingTag>
      )}
      {children}
    </div>
  )
}
