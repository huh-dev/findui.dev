import { TriangleAlert } from 'lucide-react'
import type { Health } from '@/lib/catalog/health'
import { dayInWords, timeAgo } from '@/lib/catalog/releases'
import s from './library.module.css'

/** How long ago the newest release was. The exact day and the version show on hover. */
export function LastRelease({ day, version }: { day: string; version: string | null }) {
  return (
    <p className={s.released}>
      Released{' '}
      <time dateTime={day} title={version ? `Version ${version}, ${dayInWords(day)}` : dayInWords(day)}>
        {timeAgo(day)}
      </time>
    </p>
  )
}

const PROBLEMS: Readonly<Record<NonNullable<Health['problem']>, string>> = {
  deprecated: 'Marked as deprecated by its makers',
  archived: 'The repository is archived',
}

/** For a library that people should not start with anymore. */
export function Problem({ problem }: { problem: NonNullable<Health['problem']> }) {
  return (
    <div className={s.problem}>
      <TriangleAlert aria-hidden="true" size={18} />
      <p>
        <strong>{PROBLEMS[problem]}</strong> Look at a similar library before you start with this one.
      </p>
    </div>
  )
}
