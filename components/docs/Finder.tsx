'use client'

import { Search } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { findTopics, GROUPS, TOPICS, type Topic } from '@/lib/docs'
import s from './docs.module.css'

const textOf = (id: string) => document.getElementById(id)?.textContent ?? ''

/** What someone types and what it finds. Enter opens the best match. `onGo` runs before the page moves to a section. */
export function useFinder(onGo?: () => void) {
  const [query, setQuery] = useState('')
  const found = findTopics(query, textOf)
  const best = query.trim() ? found[0] : undefined

  const go = () => {
    setQuery('')
    onGo?.()
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && best) {
      event.preventDefault()
      event.currentTarget.blur()
      go()
      window.location.hash = best.id
    } else if (event.key === 'Escape') {
      // On the page, Escape also leaves the field. In the dialog the next Escape closes it.
      if (query) event.preventDefault()
      if (!onGo) event.currentTarget.blur()
      setQuery('')
    }
  }
  return { query, setQuery, found, best, go, onKeyDown }
}

type FieldProps = {
  query: string
  onQuery: (query: string) => void
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
  input?: RefObject<HTMLInputElement | null>
}

export function Field({ query, onQuery, onKeyDown, input }: FieldProps) {
  return (
    <label className={s.find}>
      <Search size={15} aria-hidden="true" />
      <span className="sr-only">Find in the docs</span>
      <input
        ref={input}
        type="search"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Find in the docs"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="go"
        aria-keyshortcuts="/"
      />
      <kbd aria-hidden="true">/</kbd>
    </label>
  )
}

export function NothingFound({ query, found }: { query: string; found: readonly Topic[] }) {
  return (
    <p role="status" className={s.none}>
      {found.length === 0 && (
        <>
          Nothing about “{query.trim()}”. The UI libraries are in the <Link href="/library">library</Link>.
        </>
      )}
    </p>
  )
}

type MenuProps = {
  current: string | null
  topics?: readonly Topic[]
  best?: Topic
  onGo?: () => void
}

/** The parts of the page. */
export function Menu({ current, topics = TOPICS, best, onGo }: MenuProps) {
  const list = useRef<HTMLElement>(null)

  // On a low window the list scrolls by itself, so the current section has to be brought into view.
  useEffect(() => {
    const box = list.current
    const link = box?.querySelector<HTMLElement>('[aria-current]')
    if (!box || !link) return
    const top = link.offsetTop
    if (top < box.scrollTop + 40) box.scrollTop = top - 60
    else if (top > box.scrollTop + box.clientHeight - 60) box.scrollTop = top - box.clientHeight + 90
  }, [current])

  return (
    <nav ref={list} aria-label="On this page" className={s.menu}>
      {GROUPS.map((group) => {
        const own = topics.filter((topic) => topic.group === group.id)
        if (own.length === 0) return null
        return (
          <div key={group.id} role="group" aria-label={group.title}>
            <p>{group.title}</p>
            {own.map(({ id, title }) => (
              <a key={id} href={`#${id}`} onClick={onGo} aria-current={current === id ? 'location' : undefined} data-best={best?.id === id || undefined}>
                {title}
              </a>
            ))}
          </div>
        )
      })}
    </nav>
  )
}

/** The search field and the menu together, for the dialog. Typing turns the menu into what it finds. */
export function Finder({ current, onGo }: { current: string | null; onGo: () => void }) {
  const { query, setQuery, found, best, go, onKeyDown } = useFinder(onGo)
  return (
    <>
      <Field query={query} onQuery={setQuery} onKeyDown={onKeyDown} />
      <div className={s.found}>
        <Menu current={current} topics={query.trim() ? found : undefined} best={best} onGo={go} />
        <NothingFound query={query} found={found} />
      </div>
    </>
  )
}
