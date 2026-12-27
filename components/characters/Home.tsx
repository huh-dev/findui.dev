'use client'

import { Fragment, useCallback, useRef, useSyncExternalStore } from 'react'
import { characterFor, KINDS } from '@/lib/characters'
import { NAMES } from '@/lib/characters/names'
import { CopyPrompt } from './CopyPrompt'
import { Field, type FieldHandle } from './Field'
import { Headline } from './Headline'
import s from './home.module.css'
import shell from './shell.module.css'
import { pressStart } from './press-start'
import { Snow } from './Snow'
import { TopBar } from './TopBar'
import { useGaze } from './use-gaze'

const COMPACT = '(max-width: 699px)'

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(COMPACT)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
/** Null on the server, where the width is not known. */
const useCompact = () => useSyncExternalStore(subscribe, () => window.matchMedia(COMPACT).matches, () => null)

/** How big a character is when it joins the pile. */
const TOSSED = 96

export function Home() {
  const page = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const field = useRef<FieldHandle>(null)
  const started = useRef(false)
  const compact = useCompact()
  const tosses = useRef(0)
  useGaze(page)

  /** On the first load the logo presses the button. After a page change, or when the layout changes, the characters come without it. */
  const begin = useCallback((pour: () => Promise<void>) => {
    const first = !started.current && !document.documentElement.dataset.pageChange
    started.current = true
    const logo = page.current?.querySelector<SVGElement>('[data-top-bar] a > [data-gaze]')
    void (first && logo && button.current ? pressStart(logo, button.current, pour) : pour())
  }, [])

  /** Every copy throws one more character out of the button and onto the pile. */
  const toss = (from: DOMRect) => {
    const turn = tosses.current++
    const kind = KINDS[turn % KINDS.length] ?? KINDS[0]
    const character = characterFor(kind, NAMES[(turn * 3 + 1) % NAMES.length] ?? 'Ada')
    field.current?.throwIn(character, new DOMRect(from.left + (from.width - TOSSED) / 2, from.top + (from.height - TOSSED) / 2, TOSSED, TOSSED))
  }

  return (
    <div ref={page} className={`${shell.page} ${shell.dots} ${s.home}`}>
      <div className={`${shell.mountain} ${s.mountain}`} aria-hidden="true" />
      <TopBar />
      <main id="main" className={s.main}>
        <div ref={text} className={s.copy}>
          <div className={s.hero}>
            <Headline />
            <CopyPrompt button={button} onCopied={toss} />
          </div>
        </div>
      </main>
      {compact !== null && (
        <Fragment key={String(compact)}>
          <Snow side="left" />
          <Snow side="right" />
          <Field compact={compact} text={text} source={button} onReady={begin} ref={field} />
        </Fragment>
      )}
    </div>
  )
}
