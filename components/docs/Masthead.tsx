'use client'

import { useEffect, useRef } from 'react'
import { CopyButton } from '@/components/characters/CopyButton'
import shell from '@/components/characters/shell.module.css'
import { cn } from '@/lib/utils'
import s from './docs.module.css'
import { Search } from './Search'

/** The title of the docs above the front page's mountain, with the two things people come for: the prompt and the search. */
export function Masthead({ lede }: { lede: string }) {
  const field = useRef<HTMLInputElement>(null)

  // Contents listens for the same key, and opens its own search when this field is scrolled away.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const box = field.current?.getBoundingClientRect()
      if (event.key !== '/' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || !box || box.top < 0) return
      if (document.querySelector('dialog[open]')) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return
      event.preventDefault()
      field.current?.focus()
    }
    // Capture, so this runs before the listener in Contents.
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])

  return (
    <div className={s.head}>
      <div className={s.intro}>
        <h1>Docs</h1>
        <p>{lede}</p>
        <div className={s.actions}>
          <CopyButton small />
          <Search input={field} />
        </div>
      </div>
      <div className={cn(shell.mountain, s.mountain)} aria-hidden="true" />
    </div>
  )
}
