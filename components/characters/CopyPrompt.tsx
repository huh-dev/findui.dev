'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { cn } from '@/lib/utils'
import copyButton from './copy-button.module.css'
import { GlossButton } from './GlossButton'
import { Halves } from './Halves'
import halves from './halves.module.css'
import s from './home.module.css'

type Props = {
  /** The blue button, or the blue half while it is open. The characters come out of it. */
  button: RefObject<HTMLButtonElement | null>
  onCopied: (from: DOMRect) => void
}

/** The one action on the front page. The button splits into two halves: the skill, and the prompt without it. */
export function CopyPrompt({ button, onCopied }: Props) {
  const root = useRef<HTMLDivElement>(null)
  // `closed` is only set after it has been open, so the first load does not play the closing.
  const [state, setState] = useState<'new' | 'open' | 'closed'>('new')
  const refocus = useRef(false)
  const open = state === 'open'

  const close = (focus: boolean) => {
    refocus.current = focus
    setState('closed')
  }

  // What had the focus is gone after a change, so it goes to what took its place.
  useEffect(() => {
    if (state === 'open' || (state === 'closed' && refocus.current)) button.current?.focus({ preventScroll: true })
  }, [state, button])

  useEffect(() => {
    if (!open) return
    const onPointerDown = ({ target }: PointerEvent) => {
      if (target instanceof Node && !root.current?.contains(target)) close(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) close(true)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={root} className={s.action} data-open={open || undefined}>
      {open ? (
        <Halves first={button} onCopied={onCopied} onClose={() => close(true)} />
      ) : (
        <GlossButton ref={button} pocket aria-expanded={false} className={cn(copyButton.plain, state === 'closed' && halves.joined)} onClick={() => setState('open')}>
          Add to my agent
        </GlossButton>
      )}
    </div>
  )
}
