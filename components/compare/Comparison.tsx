import { Check, Minus } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Picture } from '@/components/library/Picture'
import type { getCompared } from '@/lib/catalog/browse'
import { neededFor, partName, partsOf } from '@/lib/catalog/words'
import { cn } from '@/lib/utils'
import { TakeAway } from './Actions'
import s from './compare.module.css'
import { Side } from './Side'

type Compared = Awaited<ReturnType<typeof getCompared>>[number]
type RowProps = {
  name: string
  /** The name is only read aloud, because everyone else sees what it is. */
  hidden?: boolean
  className?: string
  libraries: readonly Compared[]
  children: (library: Compared) => ReactNode
}

/** One fact about every library. */
function Row({ name, hidden, className, libraries, children }: RowProps) {
  return (
    <div role="row" className={cn(s.row, className)}>
      <div role="rowheader" className={cn(s.fact, hidden && s.hidden)}>
        <span className={hidden ? 'sr-only' : undefined}>{name}</span>
      </div>
      {libraries.map((library, i) => (
        <div key={library.id} role="cell" data-column={i}>
          {children(library)}
        </div>
      ))}
    </div>
  )
}

/** The same facts of two or three libraries in the same order, as on the page of each one. */
export function Comparison({ libraries }: { libraries: readonly Compared[] }) {
  const ids = libraries.map(({ id }) => id)
  return (
    <Side names={libraries.map(({ name }) => name)}>
      <div role="row" className={cn(s.row, s.names)}>
        <div role="columnheader" className={cn(s.fact, s.hidden)}>
          <span className="sr-only">Fact</span>
        </div>
        {libraries.map(({ id, name }, i) => (
          <div key={id} role="columnheader" data-column={i}>
            <Link href={`/library/${id}`}>{name}</Link>
            {ids.length > 2 && <TakeAway name={name} rest={ids.filter((one) => one !== id)} />}
          </div>
        ))}
      </div>
      <Row name="Looks like" hidden className={s.pictures} libraries={libraries}>
        {({ name, pictures: [cover] }) => <Picture picture={cover} name={name} alt={`Parts from ${name}`} sizes="(min-width: 860px) 400px, 50vw" />}
      </Row>
      <Row name="Best at" hidden className={s.fit} libraries={libraries}>
        {({ fit }) => fit}
      </Row>
      <Row name="Works with" libraries={libraries}>
        {({ groups }) => groups.flatMap(({ frameworks }) => frameworks.map(({ name }) => name)).join(', ')}
      </Row>
      <Row name="Price" libraries={libraries}>
        {({ price }) => price}
      </Row>
      <Row name="You need" libraries={libraries}>
        {(library) => neededFor(library).join(', ') || 'Nothing else'}
      </Row>
      <div role="row" className={cn(s.row, s.has)}>
        <div role="rowheader" className={s.fact}>
          Has
        </div>
      </div>
      {partsOf(libraries).map(({ value }) => (
        <Row key={value} name={partName(value)} className={s.part} libraries={libraries}>
          {({ covers }) => {
            const has = covers.includes(value)
            const Mark = has ? Check : Minus
            return (
              <span data-has={has}>
                <Mark aria-hidden size={18} strokeWidth={has ? 2.5 : 2} />
                <span className="sr-only">{has ? 'Yes' : 'No'}</span>
                {/* On a phone the name of the part is next to the mark. */}
                <span aria-hidden="true">{partName(value)}</span>
              </span>
            )
          }}
        </Row>
      ))}
      <Row name="Looks" libraries={libraries}>
        {({ style }) => style}
      </Row>
      <Row name="Not for" libraries={libraries}>
        {({ skip }) => skip}
      </Row>
    </Side>
  )
}
