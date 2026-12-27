'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

type Props = {
  /** The id of the section in the docs. */
  id: string
  children: ReactNode
}

/** A link to a part of the docs. In the docs it is a plain anchor, because they listen for hashchange and the router
    changes the address without one. */
export function SectionLink({ id, children }: Props) {
  return usePathname() === '/docs' ? <a href={`#${id}`}>{children}</a> : <Link href={`/docs#${id}`}>{children}</Link>
}
