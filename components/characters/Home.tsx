'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Wall, type WallHandle } from '@/components/wall/Wall'
import { reducedMotionQuery } from '@/lib/reduced-motion'
import { CopyPrompt } from './CopyPrompt'
import { Headline } from './Headline'
import s from './home.module.css'
import shell from './shell.module.css'
import { Snow } from './Snow'
import { TopBar } from './TopBar'

const COMPACT = '(max-width: 699px)'
/** From here there is room for the wall beside the text. */
const SIDES = '(min-width: 1200px)'

/** Null on the server, where the width is not known. */
function useMedia(media: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const query = window.matchMedia(media)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    [media],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(media).matches,
    () => null,
  )
}

const changedPage = () => typeof document !== 'undefined' && document.documentElement.dataset.pageChange !== undefined

export function Home() {
  const button = useRef<HTMLButtonElement>(null)
  const wall = useRef<WallHandle>(null)
  /** The opening plays once, not again when the window gets wider. */
  const opened = useRef(false)
  // After a page change the wall is part of the page from its first frame. The server and the first load start without it.
  const [started, setStarted] = useState(changedPage)
  const compact = useMedia(COMPACT)
  const sides = useMedia(SIDES)

  /** On the first load the cards come out of the button. After a page change they come in with the page (wall.module.css). */
  useEffect(() => {
    if (sides === null || opened.current) return
    opened.current = true
    if (!changedPage() && !reducedMotionQuery().matches && button.current) wall.current?.deal(button.current)
    setStarted(true)
  }, [sides])

  useEffect(
    () => () => {
      opened.current = false
    },
    [],
  )

  return (
    <div className={`${shell.page} ${shell.dots} ${s.home}`}>
      <div className={`${shell.mountain} ${s.mountain}`} aria-hidden="true" />
      <TopBar />
      <main id="main" className={s.main}>
        <div className={s.copy}>
          <div className={s.hero}>
            <Headline />
            <CopyPrompt button={button} onCopied={() => wall.current?.spin()} />
          </div>
        </div>
      </main>
      {compact !== null && (
        <div key={compact ? 'small-snow' : 'snow'}>
          <Snow side="left" />
          <Snow side="right" />
        </div>
      )}
      {sides !== null && <Wall key={sides ? 'columns' : 'rows'} sides={sides} shown={started} ref={wall} />}
    </div>
  )
}
