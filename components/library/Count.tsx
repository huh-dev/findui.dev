import s from './filters.module.css'

/** How many libraries a choice would leave. */
export function Count({ count }: { count: number }) {
  return (
    <span className={s.count}>
      {count.toLocaleString('en')}
      <span className="sr-only"> {count === 1 ? 'library' : 'libraries'}</span>
    </span>
  )
}
