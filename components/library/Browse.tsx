'use client'

import { Check, Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRef, useState, type ReactNode } from 'react'
import type { Choices, Listed } from '@/lib/catalog/browse'
import { libraryAddress, LONGEST_SEARCH, type Filters } from '@/lib/catalog/filters'
import a from './add/add.module.css'
import s from './browse.module.css'
import { FilterGroup } from './FilterGroup'
import f from './filters.module.css'
import { FrameworkFilter } from './FrameworkFilter'
import { LibraryRow } from './LibraryRow'
import { OrderMenu } from './OrderMenu'
import { useFilters } from './use-filters'
import { usePhonePanel } from './use-phone-panel'

/** Only the owner's browser loads it. */
const AddPanel = dynamic(() => import('./add/AddPanel'))

type Props = {
  /** What the address says. */
  filters: Filters
  choices: Choices
  found: number
  /** Whether this is the owner, who can add libraries. The server checks it again for everything the panel does. */
  owner: boolean
  /** The libraries that fit. */
  children: ReactNode
}

const without = <Value,>(list: readonly Value[], value: Value) => list.filter((one) => one !== value)
const toggle = <Value,>(list: readonly Value[], value: Value) => (list.includes(value) ? without(list, value) : [...list, value])

const NOTHING_CHOSEN: Partial<Filters> = { framework: '', has: [], price: [], look: [], only: [] }

type ChangeProps = { label: string; filters: Filters; change: Partial<Filters>; onChoose: (change: Partial<Filters>) => void; className?: string; children: ReactNode }

/** A link to the same libraries with one thing changed. */
function Change({ label, filters, change, onChoose, className, children }: ChangeProps) {
  return (
    <Link
      href={libraryAddress({ ...filters, page: 1, ...change })}
      aria-label={label}
      className={className}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault()
        onChoose(change)
      }}
    >
      {children}
    </Link>
  )
}

/** The filters next to the libraries. They stay in view while the libraries scroll. */
export function Browse({ filters, choices, found, owner, children }: Props) {
  const { shown, text, pending, top, go, search } = useFilters(filters)
  const { open, setOpen, close, panel, button, onKeyDown } = usePhonePanel()
  const count = useRef<HTMLParagraphElement>(null)
  const [adding, setAdding] = useState(false)
  // It loads when it is opened the first time, and then it stays.
  const [everAdding, setEverAdding] = useState(false)
  const [added, setAdded] = useState<Listed | null>(null)
  const addedTitle = useRef<HTMLParagraphElement>(null)

  const labelOf = (field: keyof Choices, value: string) => choices[field].find((choice) => choice.value === value)?.label ?? value
  const framework = choices.framework.flatMap((choice) => [choice, ...choice.more]).find(({ value }) => value === shown.framework)
  const chosen: { label: string; change: Partial<Filters> }[] = [
    ...(shown.framework && framework ? [{ label: framework.label, change: { framework: '' } }] : []),
    ...shown.has.map((value) => ({ label: labelOf('has', value), change: { has: without(shown.has, value) } })),
    ...shown.price.map((value) => ({ label: labelOf('price', value), change: { price: without(shown.price, value) } })),
    ...shown.look.map((value) => ({ label: labelOf('look', value), change: { look: without(shown.look, value) } })),
  ]
  const chips = [...chosen, ...shown.only.map((value) => ({ label: labelOf('only', value), change: { only: without(shown.only, value) } }))]
  const libraries = `${found.toLocaleString('en')} ${found === 1 ? 'library' : 'libraries'}`

  const choose = (change: Partial<Filters>) => {
    go(change)
    // The link is about to go, and the focus needs somewhere to be.
    count.current?.focus({ preventScroll: true })
  }

  return (
    // Without JavaScript the browser sends the form itself, and the button for that is only there then.
    <form
      action="/library"
      className={s.split}
      onSubmit={(event) => {
        event.preventDefault()
        go({})
      }}
    >
      <div
        ref={panel}
        id="filters"
        className={f.panel}
        data-open={open}
        tabIndex={open ? -1 : undefined}
        onKeyDown={onKeyDown}
        {...(open ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Filters' } : {})}
      >
        <div className={f.head}>
          <p>Filters</p>
          <button type="button" onClick={close} aria-label="Close the filters">
            <X aria-hidden size={20} />
          </button>
        </div>
        <div className={f.groups}>
          <a className={f.skip} href="#results">
            Skip the filters
          </a>
          <FrameworkFilter choices={choices.framework} chosen={shown.framework} onChoose={(value) => go({ framework: value })} />
          <FilterGroup name="has" title="What you need" choices={choices.has} chosen={shown.has} onChoose={(value) => go({ has: toggle(shown.has, value) })} />
          <FilterGroup name="price" title="Price" choices={choices.price} chosen={shown.price} onChoose={(value) => go({ price: toggle(shown.price, value) })} />
          <FilterGroup name="look" title="Look" choices={choices.look} chosen={shown.look} onChoose={(value) => go({ look: toggle(shown.look, value) })} />
          <button type="submit" className={f.submit}>
            Show libraries
          </button>
        </div>
        <div className={f.foot}>
          <button type="button" onClick={close}>
            Show {libraries}
          </button>
        </div>
      </div>
      <div ref={top} className={s.list}>
        <div className={s.tools}>
          <label className={s.search}>
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search the libraries</span>
            <input
              type="search"
              name="q"
              value={text}
              onChange={(event) => search(event.target.value)}
              placeholder="Search by name, link or what it does"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              maxLength={LONGEST_SEARCH}
            />
          </label>
          <button ref={button} type="button" className={s.toggle} aria-haspopup="dialog" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(true)}>
            <SlidersHorizontal aria-hidden size={16} />
            {chosen.length > 0 ? `Filters (${chosen.length})` : 'Filters'}
          </button>
          <OrderMenu filters={shown} only={choices.only} onOrder={(sort) => go({ sort })} onOnly={(value) => go({ only: toggle(shown.only, value) })} />
          {owner && (
            <button
              type="button"
              className={a.toggle}
              aria-expanded={adding}
              onClick={() => {
                setAdding(!adding)
                setEverAdding(true)
                setAdded(null)
              }}
            >
              <Plus aria-hidden size={17} strokeWidth={2.4} />
              {adding ? 'Close' : 'Add'}
            </button>
          )}
          {/* The menu is not part of the form, and the form is what a browser without JavaScript sends. */}
          {shown.sort !== 'used' && <input type="hidden" name="sort" value={shown.sort} />}
          {shown.only.length > 0 && <input type="hidden" name="only" value={shown.only.join(',')} />}
        </div>
        {owner && everAdding && (
          <AddPanel
            open={adding}
            frameworks={choices.framework}
            onAdded={(library) => {
              setAdding(false)
              setAdded(library)
              // The button that was pressed is gone.
              requestAnimationFrame(() => {
                addedTitle.current?.focus({ preventScroll: true })
                // Above the panel, so its closing does not move it.
                if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView()
              })
            }}
          />
        )}
        {added && (
          <div className={a.added}>
            <p ref={addedTitle} tabIndex={-1}>
              <Check aria-hidden size={16} />
              {added.name} is in the library
            </p>
            <ul>
              <LibraryRow library={added} />
            </ul>
          </div>
        )}
        <div className={s.chosen}>
          <p ref={count} role="status" tabIndex={-1}>
            {libraries}
          </p>
          {chips.map(({ label, change }) => (
            <Change key={label} label={`Remove ${label}`} filters={shown} change={change} onChoose={choose}>
              <span>{label}</span>
              <X aria-hidden size={14} />
            </Change>
          ))}
          {chips.length > 1 && (
            <Change className={s.clear} label="Clear all filters" filters={shown} change={NOTHING_CHOSEN} onChoose={choose}>
              Clear all
            </Change>
          )}
        </div>
        <div id="results" tabIndex={-1} className={s.results} aria-busy={pending}>
          {children}
        </div>
      </div>
    </form>
  )
}
