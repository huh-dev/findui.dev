'use client'

import { useToast } from '@/components/ToastProvider'
import { CopyCheck, useReceipt } from '@/components/ui/copy-check'
import { countCopy } from '@/lib/count-copy'
import type { Copy } from '@/lib/skill'
import { cn } from '@/lib/utils'
import s from './prose.module.css'

/** `tall` keeps a long text in a box that scrolls. `counts` is for the ways to use findui itself. */
export function CodeBlock({ code, label, tall, counts }: { code: string; label: string; tall?: boolean; counts?: Copy }) {
  const [copied, showCopied] = useReceipt()
  const toast = useToast()
  const copy = () =>
    navigator.clipboard.writeText(code).then(
      () => {
        showCopied()
        if (counts) countCopy(counts)
      },
      () => toast('Could not copy', 'The browser blocked the clipboard.'),
    )
  return (
    <div className={cn(s.code, tall && s.tall)}>
      {/* A box that scrolls has to be reachable from the keyboard. */}
      <pre {...(tall && { tabIndex: 0, role: 'region', 'aria-label': label })}>
        <code>{code}</code>
      </pre>
      <button type="button" onClick={copy} aria-label={`Copy ${label}`}>
        <CopyCheck copied={copied} />
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </div>
  )
}
