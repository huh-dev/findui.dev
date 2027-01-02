import Link from 'next/link'
import type { CSSProperties } from 'react'
import { describeMonths, describeReleases, type Releases } from '@/lib/catalog/releases'
import s from './release-months.module.css'

const place = (i: number): CSSProperties & { '--i': number } => ({ '--i': i })

/** The last 12 months, filled when there was a release. Hovering a month says how many. A screen reader gets one sentence instead. */
export function ReleaseMonths({ id, releases }: { id: string; releases: Releases }) {
  return (
    <>
      <span className="sr-only">{describeReleases(releases)}</span>
      {/* It lies above the link of the whole row, so it has to open the library too. */}
      <Link href={`/library/${id}`} className={s.months} prefetch={false} tabIndex={-1} aria-hidden="true">
        {describeMonths(releases).map(({ count, text }, i) => (
          <span key={text} data-released={count > 0} data-text={text} style={place(i)} />
        ))}
      </Link>
    </>
  )
}
