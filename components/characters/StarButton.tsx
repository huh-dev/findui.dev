'use client'

import { createContext, use, type ReactNode } from 'react'
import { Star } from 'lucide-react'
import { REPO_URL } from '@/lib/github'
import s from './shell.module.css'

const Stars = createContext<number | null>(null)

/** The root layout reads the count on the server, and the button shows it wherever the bar is. */
export function StarsProvider({ stars, children }: { stars: number | null; children: ReactNode }) {
  return <Stars value={stars}>{children}</Stars>
}

/** 128, 1.2K, 12K: never more than four characters, because a phone has no room for more. */
const short = new Intl.NumberFormat('en', { notation: 'compact' })

export function StarButton() {
  const stars = use(Stars)
  const star = <Star size={14} className={s.star} aria-hidden="true" />
  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={s.github}
      data-counted={stars !== null || undefined}
      aria-label={stars === null ? 'Star findui on GitHub' : `Star findui on GitHub, ${stars} so far`}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
      </svg>
      <span className={s.githubLabel}>Star</span>
      {stars === null ? (
        star
      ) : (
        <span className={s.count}>
          {star}
          <span>{short.format(stars)}</span>
        </span>
      )}
    </a>
  )
}
