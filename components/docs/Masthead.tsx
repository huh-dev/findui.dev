import s from './docs.module.css'

/** The title of the docs, low enough that the text starts on the first screen. */
export function Masthead({ lede }: { lede: string }) {
  return (
    <div className={s.head}>
      <h1>Docs</h1>
      <p>{lede}</p>
    </div>
  )
}
