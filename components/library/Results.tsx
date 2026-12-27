'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Listed } from '@/lib/catalog/browse'
import { LibraryRow } from './LibraryRow'
import s from './results.module.css'

type Loaded = {
  libraries: readonly Listed[]
  /** The address of the libraries after these. Null after the last. */
  next: string | null
}

/** What was already loaded for an address, so the back button returns to the same place in the list. */
const kept = new Map<string, Loaded>()
const MOST_KEPT = 20

function keep(address: string, loaded: Loaded) {
  kept.delete(address)
  kept.set(address, loaded)
  const oldest = kept.keys().next().value
  if (kept.size > MOST_KEPT && oldest !== undefined) kept.delete(oldest)
}

/** The catalog can change while someone scrolls, and then a library can come twice. */
function join(first: readonly Listed[], more: readonly Listed[]) {
  const ids = new Set(first.map(({ id }) => id))
  return [...first, ...more.filter(({ id }) => !ids.has(id))]
}

type Props = Loaded & {
  /** Give it as the key too, because other filters are another list. */
  address: string
  found: number
}

/** The libraries that fit. The next ones load before you reach the end. */
export function Results({ address, libraries, next, found }: Props) {
  const [loaded, setLoaded] = useState<Loaded>(() => {
    const before = kept.get(address)
    return before ? { libraries: join(libraries, before.libraries), next: before.next } : { libraries, next }
  })
  const [failed, setFailed] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController>(null)

  const load = useCallback(async () => {
    if (!loaded.next || request.current) return
    const controller = new AbortController()
    request.current = controller
    setFailed(false)
    try {
      const response = await fetch(`/api${loaded.next}`, { signal: controller.signal })
      if (!response.ok) throw new Error(`The libraries answered with ${response.status}`)
      const more = (await response.json()) as Loaded
      const all = { libraries: join(loaded.libraries, more.libraries), next: more.next }
      keep(address, all)
      setLoaded(all)
    } catch {
      if (!controller.signal.aborted) setFailed(true)
    } finally {
      if (request.current === controller) request.current = null
    }
  }, [address, loaded])

  useEffect(
    () => () => {
      request.current?.abort()
      request.current = null
    },
    [],
  )

  // Looks again after every load, because on a large screen the end can still be in view. On a phone the footer is taller
  // than the screen, so someone who jumps to the bottom has the end above them.
  useEffect(() => {
    if (!end.current || !loaded.next || failed) return
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && void load(), { rootMargin: '1500px 0px' })
    observer.observe(end.current)
    return () => observer.disconnect()
  }, [load, loaded.next, failed])

  return (
    <>
      <ul>
        {loaded.libraries.map((library) => (
          <LibraryRow key={library.id} library={library} />
        ))}
      </ul>
      {loaded.next && (
        <div ref={end} className={s.more} data-failed={failed}>
          {failed ? (
            <>
              <p role="alert">The next libraries did not load.</p>
              <button type="button" onClick={() => void load()}>
                Try again
              </button>
            </>
          ) : (
            <>
              {[0, 1, 2].map((one) => (
                <span key={one} aria-hidden="true" className={s.waiting} />
              ))}
              {/* For search engines, and for a browser without JavaScript. */}
              <a href={loaded.next}>Show more libraries</a>
            </>
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {loaded.libraries.length > libraries.length && `${loaded.libraries.length.toLocaleString('en')} of ${found.toLocaleString('en')} libraries are loaded`}
      </p>
    </>
  )
}
