import type { ReactNode } from 'react'
import './Section.css'

interface SectionProps {
  id?: string
  labelledBy?: string
  className?: string
  children: ReactNode
}

export default function Section({ id, labelledBy, className, children }: SectionProps) {
  const classes = ['editorial-section', className].filter(Boolean).join(' ')
  return (
    <section id={id} aria-labelledby={labelledBy} className={classes}>
      {children}
    </section>
  )
}

interface SectionHeadProps {
  id: string
  title: string
  note?: string
}

export function SectionHead({ id, title, note }: SectionHeadProps) {
  return (
    <div className="section-head">
      <h2 id={id} className="section-head__title">
        {title}
      </h2>
      {note ? <p className="section-head__note">{note}</p> : null}
    </div>
  )
}
