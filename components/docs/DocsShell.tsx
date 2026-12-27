'use client'

import { useRef, type ReactNode } from 'react'
import shell from '@/components/characters/shell.module.css'
import { useGaze } from '@/components/characters/use-gaze'
import { cn } from '@/lib/utils'
import s from './docs.module.css'

/** The page around the docs, where every character looks at the pointer. */
export function DocsShell({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null)
  useGaze(page)
  return (
    <div ref={page} className={cn(shell.page, shell.dots, s.page)}>
      {children}
    </div>
  )
}
