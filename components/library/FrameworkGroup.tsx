'use client'

import { useState } from 'react'
import type { CatalogLibrary } from '@/lib/catalog/schema'
import s from './more-libraries.module.css'
import { MostUsed } from './MostUsed'

/** How the catalog says that the install line is for one of several frameworks. */
const OWN_PACKAGE = 'The package for your framework'

type Props = {
  id: string
  name: string
  /** This framework and what it is based on. The API also sends what works on any website, and that has its own group. */
  madeFor: readonly string[]
  /** Names, in order. Empty when nobody knows. */
  mostUsed: readonly string[]
  count: number
}

type Entry = CatalogLibrary & { mostUsed: boolean }

type State = { step: 'closed' | 'loading' | 'failed' } | { step: 'ready'; libraries: readonly Entry[] }

/** As many names as fit next to the framework. */
const NAMES = 4

/** One framework. Its libraries load when it opens, because all of them together are too much for one page. */
export function FrameworkGroup({ id, name, madeFor, mostUsed, count }: Props) {
  const [state, setState] = useState<State>({ step: 'closed' })

  async function load() {
    setState({ step: 'loading' })
    try {
      const response = await fetch(`/api/catalog?framework=${id}`)
      if (!response.ok) throw new Error(`The catalog answered ${response.status}`)
      const { libraries }: { libraries: readonly Entry[] } = await response.json()
      const own = libraries.filter(({ frameworks }) => frameworks.some((one) => madeFor.includes(one)))
      const place = ({ name: one }: Entry) => (mostUsed.includes(one) ? mostUsed.indexOf(one) : mostUsed.length)
      setState({ step: 'ready', libraries: own.sort((a, b) => place(a) - place(b)) })
    } catch (error) {
      console.error(error)
      setState({ step: 'failed' })
    }
  }

  return (
    <details
      id={`framework-${id}`}
      className={s.group}
      onToggle={({ currentTarget }) => {
        if (currentTarget.open && (state.step === 'closed' || state.step === 'failed')) void load()
      }}
    >
      <summary>
        <h3>{name}</h3>
        {mostUsed.length > 0 && (
          <p>
            <span className="sr-only">Most used: </span>
            {mostUsed.slice(0, NAMES).join(', ')}
          </p>
        )}
        <span>
          {count} <span className="sr-only">{count === 1 ? 'library' : 'libraries'}</span>
        </span>
      </summary>
      <div role="status">
        {state.step === 'loading' && <p className={s.note}>Loading {name} libraries</p>}
        {state.step === 'failed' && (
          <p className={s.note}>
            The libraries did not load.{' '}
            <button type="button" onClick={() => void load()}>
              Try again
            </button>
          </p>
        )}
      </div>
      {state.step === 'ready' && (
        <ul>
          {state.libraries.map((library) => (
            <li key={library.id}>
              <div className={s.name}>
                <a href={`https://${library.site}`} target="_blank" rel="noreferrer">
                  {library.name}
                  <span className="sr-only">, opens in a new tab</span>
                </a>
                {library.mostUsed && <MostUsed />}
              </div>
              <p>{library.fit}</p>
              <p className={s.small}>{library.price}</p>
              <code>{library.install}</code>
              {library.needs.includes(OWN_PACKAGE) && <p className={s.small}>Each framework has its own package.</p>}
            </li>
          ))}
        </ul>
      )}
    </details>
  )
}
