import type { ReactNode } from 'react'
import { CharacterSvg } from '@/components/characters/CharacterSvg'
import { characterFor, type Kind } from '@/lib/characters'
import { GROUPS, TOPICS, type GroupId } from '@/lib/docs'
import { cn } from '@/lib/utils'
import s from './docs.module.css'

type GroupProps = {
  id: GroupId
  kind: Kind
  name: string
  children: ReactNode
}

/** One of the big parts of the page, with the character that marks it. */
export function Group({ id, kind, name, children }: GroupProps) {
  return (
    <div className={s.group}>
      <h2 id={id}>
        {GROUPS.find((group) => group.id === id)?.title}
        <span>
          <CharacterSvg character={characterFor(kind, name)} />
        </span>
      </h2>
      {children}
    </div>
  )
}

type SectionProps = {
  /** An id from lib/docs, which also has the title. */
  id: string
  children: ReactNode
  /** Goes to the right of the text, or below it when there is no room. */
  example?: ReactNode
}

export function Section({ id, children, example }: SectionProps) {
  const topic = TOPICS.find((one) => one.id === id)
  if (!topic) throw new Error(`Add ${id} to TOPICS in lib/docs`)
  return (
    <section id={id} className={cn(s.section, example && s.withExample)} aria-labelledby={`${id}-title`}>
      <div>
        <h3 id={`${id}-title`}>
          <span>{topic.title}</span>
        </h3>
        {children}
      </div>
      {example && <div className={s.example}>{example}</div>}
    </section>
  )
}

/** Two short sections beside each other. */
export function Pair({ children }: { children: ReactNode }) {
  return <div className={s.pair}>{children}</div>
}

/** Names and what they mean, one per line. */
export function Facts({ rows, wide }: { rows: readonly (readonly [name: ReactNode, value: ReactNode, key: string])[]; wide?: boolean }) {
  return (
    <dl className={s.facts} data-wide={wide}>
      {rows.map(([name, value, key]) => (
        <div key={key}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
