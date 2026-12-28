import Link from 'next/link'
import type { Listed } from '@/lib/catalog/browse'
import s from './library.module.css'
import { MostUsed } from './MostUsed'
import { New } from './New'
import { Picture } from './Picture'

/** A library next to a few others. The whole card opens its page. */
export function LibraryCard({ library: { id, name, fit, price, mostUsed, isNew, picture } }: { library: Listed }) {
  return (
    <li className={s.card}>
      <Picture picture={picture} name={name} sizes="(min-width: 860px) 241px, 50vw" className={s.cover} />
      <h3>
        <Link href={`/library/${id}`}>{name}</Link>
        {isNew && <New />}
        {mostUsed && <MostUsed />}
      </h3>
      <p>{fit}</p>
      <p className={s.price}>{price}</p>
    </li>
  )
}
