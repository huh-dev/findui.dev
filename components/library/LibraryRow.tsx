import Link from 'next/link'
import { CompareTick } from '@/components/compare/CompareTick'
import type { Listed } from '@/lib/catalog/browse'
import { MostUsed } from './MostUsed'
import { New } from './New'
import { Picture } from './Picture'
import { ReleaseMonths } from './ReleaseMonths'
import s from './results.module.css'

/** As many frameworks as fit next to the name. One more takes less room than saying that there is one more. */
const NAMED = 6

const shorten = (names: readonly string[]) => (names.length > NAMED + 1 ? `${names.slice(0, NAMED).join(', ')} and ${names.length - NAMED} more` : names.join(', '))

/** One library in the results. The whole row opens its page. */
export function LibraryRow({ library: { id, name, fit, price, frameworks, mostUsed, isNew, picture, releases } }: { library: Listed }) {
  return (
    <li className={s.row}>
      <Picture picture={picture} name={name} sizes="132px" className={s.cover} />
      <div>
        <h2>
          <Link href={`/library/${id}`}>{name}</Link>
          {isNew && <New />}
          {mostUsed && <MostUsed />}
        </h2>
        <p>{fit}</p>
        <CompareTick id={id} name={name} picture={picture} />
      </div>
      <div className={s.side}>
        <p>
          <strong>{price}</strong> <span>{shorten(frameworks)}</span>
        </p>
        {releases && <ReleaseMonths id={id} releases={releases} />}
      </div>
    </li>
  )
}
