'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { deal } from './deal'
import { PARTS, type PartName } from './looks'
import { createReels, type Reels } from './reels'
import s from './wall.module.css'

/** Beside the title there is room for one tall column on each side. Two looks that are alike are never next to each other. */
const COLUMNS: readonly (readonly PartName[])[] = [
  ['price', 'weather', 'copyWindow', 'alerts', 'terminal', 'theme', 'power', 'invoices', 'chat', 'notes', 'orders', 'booking', 'labels', 'controls', 'radar', 'storage', 'time'],
  ['distance', 'saveGame', 'likes', 'payment', 'todo', 'song', 'visitors', 'questions', 'emptyBin', 'monitor', 'calendar', 'pricing', 'news', 'code', 'team', 'steps'],
]

/** On narrower pages they are two rows under the button. The parts in a row are about equally high. */
const ROWS: readonly (readonly PartName[])[] = [
  ['price', 'distance', 'copyWindow', 'visitors', 'saveGame', 'invoices', 'payment', 'todo', 'time', 'terminal', 'theme', 'chat', 'orders', 'emptyBin', 'labels', 'team'],
  ['weather', 'likes', 'power', 'song', 'controls', 'questions', 'storage', 'notes', 'pricing', 'monitor', 'booking', 'code', 'steps'],
]

export type WallHandle = {
  spin: () => void
  /** The cards come out of this button. */
  deal: (button: HTMLElement) => void
}

type Props = {
  /** Two columns beside the text, or two rows under it. Use a `key` with it: the reels are made once. */
  sides: boolean
  /** Hidden until then. */
  shown: boolean
  ref: Ref<WallHandle>
}

/**
 * Example UI components that roll past. They are only decoration that a pointer can play with, so the keyboard skips them and
 * assistive tech hears one sentence. The pause button is for everyone.
 */
export function Wall({ sides, shown, ref }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const reels = useRef<Reels | null>(null)
  const [paused, setPaused] = useState(false)

  // Before the first paint, so a page change shows every card in its place.
  useLayoutEffect(() => {
    const elements = root.current?.querySelectorAll<HTMLElement>('[data-reel]')
    if (!elements) return
    const created = createReels(Array.from(elements), { upright: sides })
    reels.current = created
    return () => {
      created.destroy()
      reels.current = null
    }
  }, [sides])

  useEffect(() => reels.current?.setPaused(paused), [paused])

  useImperativeHandle(
    ref,
    () => ({
      spin: () => reels.current?.spin(),
      deal(button) {
        const wall = root.current?.parentElement
        const wheels = reels.current
        if (!wall || !wheels) return
        wall.dataset.dealing = ''
        wheels.setHeld(true)
        void deal(Array.from(wall.querySelectorAll<HTMLElement>('[data-reel] > *')), button).then(() => {
          delete wall.dataset.dealing
          // They can be gone by now, when the window got wider or the page changed.
          if (reels.current === wheels) wheels.setHeld(false)
        })
      },
    }),
    [],
  )

  return (
    <div className={s.wall} data-layout={sides ? 'columns' : 'rows'} data-shown={shown || undefined}>
      <div ref={root} role="img" aria-label="Examples of UI components, such as charts, a calendar and a table">
        {(sides ? COLUMNS : ROWS).map((names, i) => (
          <div key={i} data-reel className={s.reel}>
            {names.map((name) => {
              const Part = PARTS[name]
              return (
                <div key={name} className={s.card}>
                  <Part />
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <button type="button" className={s.pause} onClick={() => setPaused(!paused)} aria-label={paused ? 'Play the moving examples' : 'Pause the moving examples'}>
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
    </div>
  )
}
