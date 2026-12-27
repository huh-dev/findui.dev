'use client'

import { useRef } from 'react'
import { CopyCheck } from '@/components/ui/copy-check'
import { libraryPrompt } from '@/lib/libraries'
import s from './copy-button.module.css'
import { GlossButton } from './GlossButton'
import { useCopy } from './use-copy'

/** Copies the prompt that helps an agent pick a UI library. */
export function CopyButton({ onCopied, small }: { onCopied?: (from: DOMRect) => void; small?: boolean }) {
  const button = useRef<HTMLButtonElement>(null)
  const [copied, copy] = useCopy(libraryPrompt, () => {
    if (button.current) onCopied?.(button.current.getBoundingClientRect())
  })

  return (
    <>
      <GlossButton ref={button} small={small} data-copied={copied || undefined} onClick={copy}>
        <CopyCheck copied={copied} size={20} strokeWidth={2} />
        {/* Both labels share one cell, so the button keeps its width. */}
        <span className={s.labels}>
          <span data-shown={!copied} aria-hidden={copied}>
            Copy prompt
          </span>
          <span data-shown={copied} aria-hidden={!copied}>
            Now paste it
          </span>
        </span>
      </GlossButton>
      <span role="status" className="sr-only">
        {copied ? 'Copied. Paste it into your coding agent.' : ''}
      </span>
    </>
  )
}
