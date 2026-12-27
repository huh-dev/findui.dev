'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { cn } from '@/lib/utils'
import copyButton from './copy-button.module.css'
import { GlossButton } from './GlossButton'
import { Halves } from './Halves'
import halves from './halves.module.css'
import s from './home.module.css'

type Props = {
  /** The characters come out of it. */
  button: RefObject<HTMLButtonElement | null>
  onCopied: (from: DOMRect) => void
}

/** The one action on the front page. The button splits into two halves: the skill, and the prompt without it.
    The button itself is always there, so the halves can turn back into it without a jump. */
export function CopyPrompt({ button, onCopied }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLButtonElement>(null)
  // `closing` is while the halves move back together.
  const [state, setState] = useState<'closed' | 'open' | 'closing'>('closed')
  const refocus = useRef(false)
  const open = state === 'open'

  const close = (focus: boolean) => {
    refocus.current = focus
    setState('closing')
  }

  // The focus follows what can be used now.
  useEffect(() => {
    if (state === 'open') first.current?.focus({ preventScroll: true })
    if (state === 'closing' && refocus.current) button.current?.focus({ preventScroll: true })
  }, [state, button])

  useEffect(() => {
    if (state !== 'closing') return
    let gone = false
    // Nothing to wait for when nothing moves.
    void Promise.allSettled((root.current?.getAnimations({ subtree: true }) ?? []).map(({ finished }) => finished)).then(() => {
      if (!gone) setState('closed')
    })
    return () => {
      gone = true
    }
  }, [state])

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
    <div ref={root} className={s.action} data-open={state !== 'closed' || undefined}>
      <GlossButton
        ref={button}
        pocket
        aria-expanded={open}
        data-state={state}
        className={cn(copyButton.plain, halves.pill)}
        onClick={() => setState('open')}
      >
        <span>Add to my agent</span>
      </GlossButton>
      {state !== 'closed' && <Halves first={first} pill={button} closing={!open} onCopied={onCopied} onClose={() => close(true)} />}
    </div>
  )
}
