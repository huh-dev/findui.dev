'use client'

import { X } from 'lucide-react'
import Link from 'next/link'
import { useCopy } from '@/components/characters/use-copy'
import { CopyCheck } from '@/components/ui/copy-check'
import { compareAddress } from '@/lib/catalog/compare'
import { SITE_URL } from '@/lib/seo'
import s from './compare.module.css'
import { setPicks, type Pick } from './picks'

/** Back to the list with these libraries ticked, so someone can swap one. */
export function ChangeLibraries({ libraries, address, className, children }: { libraries: readonly Pick[]; address: string; className?: string; children: string }) {
  return (
    <Link href={address} className={className} onNavigate={() => setPicks(libraries)}>
      {children}
    </Link>
  )
}

export function CopyLink({ ids }: { ids: readonly string[] }) {
  const [copied, copy] = useCopy(`${SITE_URL}${compareAddress(ids)}`)
  return (
    <button type="button" className={s.action} onClick={copy}>
      <CopyCheck copied={copied} size={16} />
      <span aria-hidden="true">{copied ? 'Link copied' : 'Copy link'}</span>
      <span className="sr-only">Copy link</span>
      <span role="status" className="sr-only">
        {copied ? 'Link copied' : ''}
      </span>
    </button>
  )
}

/** The comparison without this library. The link goes away with it, so the focus moves to the title, which says what is left. */
export function TakeAway({ name, rest }: { name: string; rest: readonly string[] }) {
  return (
    <Link
      href={compareAddress(rest)}
      replace
      scroll={false}
      prefetch={false}
      className={s.away}
      aria-label={`Take ${name} away`}
      onNavigate={() => document.getElementById('compared')?.focus({ preventScroll: true })}
    >
      <X aria-hidden size={16} />
    </Link>
  )
}
