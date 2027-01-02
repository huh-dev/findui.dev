'use client'

import { MOST_COMPARED } from '@/lib/catalog/compare'
import s from './compare-tick.module.css'
import { togglePick, usePicks, type Pick } from './picks'

/** Puts a library in the comparison, from its row on /library. */
export function CompareTick({ id, name, picture }: Pick) {
  const picks = usePicks()
  const checked = picks.some((pick) => pick.id === id)
  const full = !checked && picks.length >= MOST_COMPARED
  return (
    <label className={s.tick} title={full ? `You can compare ${MOST_COMPARED}. Take one away first.` : undefined}>
      <input type="checkbox" checked={checked} disabled={full} onChange={() => togglePick({ id, name, picture })} />
      <span>
        Compare<span className="sr-only"> {name}</span>
      </span>
    </label>
  )
}
