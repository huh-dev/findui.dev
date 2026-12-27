'use client'

import type { RefObject } from 'react'
import s from './docs.module.css'
import { Field, NothingFound, useFinder } from './Finder'

/** The most results that fit under the field without hiding the page. */
const MOST = 8

/** The search field at the top of the docs. What it finds hangs below it, best first. */
export function Search({ input }: { input: RefObject<HTMLInputElement | null> }) {
  const { query, setQuery, found, best, go, onKeyDown } = useFinder()
  return (
    <div className={s.search} onBlur={(event) => event.currentTarget.contains(event.relatedTarget) || setQuery('')}>
      <Field input={input} query={query} onQuery={setQuery} onKeyDown={onKeyDown} />
      {/* Pressing a result must not take the focus out of the field first: that would close the list. */}
      <div className={s.results} hidden={!query.trim()} onMouseDown={(event) => event.preventDefault()}>
        {found.slice(0, MOST).map(({ id, title }) => (
          <a key={id} href={`#${id}`} onClick={go} data-best={best?.id === id || undefined}>
            {title}
          </a>
        ))}
        <NothingFound query={query} found={found} />
      </div>
    </div>
  )
}
