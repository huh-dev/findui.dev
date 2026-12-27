'use client'

import { ChevronUp, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { TOPICS } from '@/lib/docs'
import { cn } from '@/lib/utils'
import s from './docs.module.css'
import { Finder, Menu } from './Finder'
import { useCurrentTopic } from './use-current-topic'

/** Beside the text on a wide window. On a narrow one it opens from a button at the bottom, and the / key opens it on both. */
export function Contents() {
  const current = useCurrentTopic()
  const dialog = useRef<HTMLDialogElement>(null)
  const title = TOPICS.find(({ id }) => id === current)?.title

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return
      event.preventDefault()
      if (!dialog.current?.open) dialog.current?.showModal()
      // The browser would focus the close button. The button on a phone leaves it there, so the keyboard stays down.
      dialog.current?.querySelector('input')?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <aside className={s.aside}>
        <Menu current={current} />
      </aside>
      <button type="button" className={cn(s.jump, title && s.shown)} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <span className="sr-only">Contents, now at </span>
        {title ?? 'Docs'}
        <ChevronUp size={16} aria-hidden="true" />
      </button>
      {/* A click that lands on the dialog itself is a click on the backdrop. */}
      <dialog ref={dialog} className={s.sheet} aria-label="Contents" onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}>
        <div>
          <button type="button" className={s.close} aria-label="Close the contents" onClick={() => dialog.current?.close()}>
            <X size={18} aria-hidden="true" />
          </button>
          <Finder current={current} onGo={() => dialog.current?.close()} />
        </div>
      </dialog>
    </>
  )
}
