'use client'

import { X } from 'lucide-react'
import Link from 'next/link'
import { useRef } from 'react'
import { Picture } from '@/components/library/Picture'
import { compareAddress, LEAST_COMPARED, MOST_COMPARED } from '@/lib/catalog/compare'
import s from './compare-bar.module.css'
import { dropPick, usePicks } from './picks'

/** The ticked libraries, at the bottom of the screen. It is only there when something is ticked. */
export function CompareBar() {
  const picks = usePicks()
  const bar = useRef<HTMLDivElement>(null)
  const count = picks.length

  const drop = (id: string) => {
    dropPick(id)
    // The button that had the focus is about to go, and with the last one the bar goes too.
    const next = count > 1 ? bar.current : document.getElementById('results')
    next?.focus({ preventScroll: true })
  }

  return (
    <>
      <p role="status" className="sr-only">
        {count > 0 && `${count} of ${MOST_COMPARED} libraries chosen to compare`}
      </p>
      {count > 0 && (
        <div ref={bar} role="region" aria-label="Libraries to compare" tabIndex={-1} className={s.bar}>
          <ul>
            {picks.map(({ id, name, picture }) => (
              <li key={id}>
                <Picture picture={picture} name={name} sizes="60px" className={s.picture} />
                <span className={s.name}>{name}</span>
                <button type="button" onClick={() => drop(id)} aria-label={`Take ${name} away`}>
                  <X aria-hidden size={15} />
                </button>
              </li>
            ))}
            {count < MOST_COMPARED && (
              <li className={s.room}>
                <span>{count < LEAST_COMPARED ? 'Choose one more' : 'One more, if you like'}</span>
              </li>
            )}
          </ul>
          {count < LEAST_COMPARED ? (
            <button type="button" className={s.go} disabled>
              Compare
            </button>
          ) : (
            <Link className={s.go} href={compareAddress(picks.map(({ id }) => id))} prefetch={false}>
              Compare {count}
            </Link>
          )}
        </div>
      )}
    </>
  )
}
