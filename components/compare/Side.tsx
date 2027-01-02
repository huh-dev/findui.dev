'use client'

import { useState, type ReactNode } from 'react'
import s from './compare.module.css'

/** The table. Two columns fit on a phone, so there the first library stays and you choose which one is next to it. */
export function Side({ names, children }: { names: readonly string[]; children: ReactNode }) {
  const [chosen, setChosen] = useState(1)
  // One can have been taken away since.
  const second = Math.min(chosen, names.length - 1)
  return (
    <>
      {names.length > 2 && (
        <div className={s.next} role="group" aria-label={`Next to ${names[0]}`}>
          <p aria-hidden="true">{names[0]} next to</p>
          <div>
            {names.slice(1).map((name, i) => (
              <button key={name} type="button" aria-pressed={second === i + 1} onClick={() => setChosen(i + 1)}>
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div role="table" aria-label="Comparison" className={s.table} data-count={names.length} data-second={second}>
        {children}
      </div>
    </>
  )
}
