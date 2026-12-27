'use client'

import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { getMostUsed } from '@/lib/catalog/most-used'
import type { LibraryPicture } from '@/lib/catalog/picture-sizes'
import { MATCHES } from '@/lib/find-libraries'
import { getLibrary, LIBRARIES, type LibraryId } from '@/lib/libraries'
import { missing, type Stack } from '@/lib/stack'
import s from './gallery.module.css'
import { LibraryTile } from './LibraryTile'
import { replaceHash, useHash } from './use-hash'
import { SentenceMenu } from './SentenceMenu'

const MOST_USED = getMostUsed(['react', 'html'])
const isMostUsed = (id: LibraryId) => MOST_USED.includes(id)

/** The most used ones first. */
const IDS: readonly LibraryId[] = [
  ...MOST_USED.flatMap((id) => LIBRARIES.filter((library) => library.id === id)),
  ...LIBRARIES.filter(({ id }) => !isMostUsed(id)),
].map(({ id }) => id)

/** The newest versions, so every library shows as usable until you say what you have. */
const NEWEST: Stack = { react: 19, tailwind: 4 }

const BUILDING = [{ value: '', label: 'anything' }, ...MATCHES.flatMap(({ label, say }) => (say ? [{ value: label, label: say }] : []))]
const REACT = [
  { value: 19, label: 'React 19' },
  { value: 18, label: 'React 18' },
  { value: 0, label: 'no React' },
]
const TAILWIND = [
  { value: 4, label: 'Tailwind CSS 4' },
  { value: 3, label: 'Tailwind CSS 3' },
  { value: 0, label: 'no Tailwind CSS' },
]

/** Every library as a picture of its own UI. The one in the address is open, and the ones that do not run on your project come last. */
export function Gallery({ pictures }: { pictures: Readonly<Record<string, readonly LibraryPicture[]>> }) {
  const [stack, setStack] = useState(NEWEST)
  /** A label from MATCHES, or empty for every library. */
  const [building, setBuilding] = useState('')
  const open = useHash()

  const match = MATCHES.find(({ label }) => label === building)
  const tiles = (match?.libraries ?? IDS).map((id) => {
    const library = getLibrary(id)
    return { id, library, lacks: missing(library, stack) }
  })
  const sorted = [...tiles.filter(({ lacks }) => lacks.length === 0), ...tiles.filter(({ lacks }) => lacks.length > 0)]
  const running = LIBRARIES.filter((library) => missing(library, stack).length === 0).length

  // A link can lead to a library that the filter has taken away. Then all of them come back first.
  useEffect(() => {
    const onHashChange = () => {
      const id = window.location.hash.slice(1)
      if (!IDS.some((one) => one === id) || document.getElementById(id)) return
      flushSync(() => setBuilding(''))
      document.getElementById(id)?.scrollIntoView()
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const filter = (label: string) => {
    setBuilding(label)
    if (open) replaceHash('')
  }

  return (
    <>
      <div className={s.say}>
        <div className={s.sentence}>
          I am building <SentenceMenu name="What you are building" options={BUILDING} value={building} onChange={filter} /> with{' '}
          <SentenceMenu name="React version" options={REACT} value={stack.react} onChange={(react) => setStack((now) => ({ ...now, react }))} /> and{' '}
          <SentenceMenu name="Tailwind CSS version" options={TAILWIND} value={stack.tailwind} onChange={(tailwind) => setStack((now) => ({ ...now, tailwind }))} />
        </div>
        <p role="status" className={s.count}>
          {running} of {LIBRARIES.length} run on your project
        </p>
      </div>
      <span role="status" className="sr-only">
        {match ? `${sorted.length} for ${match.say ?? match.label}: ${sorted.map(({ library }) => library.name).join(', ')}` : ''}
      </span>
      <div className={s.grid}>
        {sorted.map(({ id, library, lacks }) => (
          <LibraryTile key={id} library={library} pictures={pictures[id] ?? []} lacks={lacks} mostUsed={isMostUsed(id)} open={open === id} onToggle={() => replaceHash(open === id ? '' : id)} />
        ))}
      </div>
    </>
  )
}
