'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

type Props = {
  page: '/docs' | '/library'
  /** The id of the section or the library on that page. */
  id: string
  children: ReactNode
}

/** A link to a part of a page. On that page it is a plain anchor, because the docs and the library listen for hashchange
    and the router changes the address without one. */
export function SectionLink({ page, id, children }: Props) {
  return usePathname() === page ? <a href={`#${id}`}>{children}</a> : <Link href={`${page}#${id}`}>{children}</Link>
}
