import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { LibraryId } from '@/lib/libraries'
import { LIBRARY_COUNT } from '@/lib/seo'
import s from './home.module.css'
import { useTurns } from './use-turns'

/** What people build, and the library that fits it best. The phrases are about equally long, so the line looks centred with each of them. */
const FITS = [
  { id: 'board', what: 'dashboards' },
  { id: 'mantine', what: 'admin tools' },
  { id: 'affect', what: 'AI products' },
  { id: 'heroui', what: 'mobile apps' },
  { id: 'magic', what: 'homepages' },
] as const satisfies readonly { id: LibraryId; what: string }[]

const ALL = new Intl.ListFormat('en', { type: 'disjunction' }).format(FITS.map(({ what }) => what))

const order = (i: number) => {
  const style: CSSProperties & { '--i': number } = { '--i': i }
  return style
}

/** The title. Its second line takes turns: a library, and what that library is best for. */
export function Headline() {
  const { now, before, hold, release } = useTurns(FITS.length)
  const turn = (i: number) => (i === now ? (before === null ? 'first' : 'in') : i === before ? 'out' : undefined)
  return (
    <>
      <h1 className={s.title}>
        <span className="sr-only">Find the UI library for {ALL}</span>
        <span className={`${s.line} ${s.arrives}`} style={order(0)} aria-hidden="true">
          Find the UI library
        </span>
        <span className={`${s.line} ${s.arrives}`} style={order(2)} aria-hidden="true" onPointerEnter={hold} onPointerLeave={release}>
          for
          {/* Every logo and phrase is always here, in one shared cell. The cell is as wide as the longest, so nothing around it moves. */}
          <span className={`${s.turns} ${s.logos}`}>
            {FITS.map(({ id }, i) => (
              <Image key={id} src={`/libraries/marks/${id}.webp`} alt="" width={96} height={96} loading="eager" data-mark={id} data-turn={turn(i)} />
            ))}
          </span>
          <span className={s.turns}>
            {FITS.map(({ what }, i) => (
              <span key={what} data-turn={turn(i)}>
                {what}
              </span>
            ))}
          </span>
        </span>
      </h1>
      <p className={`${s.lede} ${s.arrives}`} style={order(4)}>
        {LIBRARY_COUNT[0].toUpperCase() + LIBRARY_COUNT.slice(1)} libraries compared: what each one is good at, what it needs and when to skip it.
      </p>
    </>
  )
}
