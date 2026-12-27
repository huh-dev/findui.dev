import { getOverview } from '@/lib/catalog'
import { hasDatabase } from '@/lib/db'
import { FrameworkGroup } from './FrameworkGroup'
import s from './more-libraries.module.css'

/** Every library by framework. Renders nothing until some came in through the API. */
export async function MoreLibraries() {
  // Without a database the rest of the site still works, so nobody needs one to try the code.
  if (!hasDatabase()) return null
  const { frameworks } = await getOverview()
  const groups = frameworks
    .filter(({ libraries }) => libraries.length > 0)
    .sort((a, b) => b.libraries.length - a.libraries.length || a.name.localeCompare(b.name))
  if (groups.length === 0) return null
  const total = new Set(groups.flatMap(({ libraries }) => libraries)).size
  return (
    <section id="frameworks" className={s.more} aria-labelledby="more-title">
      <h2 id="more-title">All frameworks</h2>
      <p>{total.toLocaleString('en')} UI libraries for websites and apps. Next to each framework are its most used ones, by downloads in December 2026.</p>
      {groups.map(({ id, name, madeFor, mostUsed, libraries }) => (
        <FrameworkGroup key={id} id={id} name={name} madeFor={madeFor} mostUsed={mostUsed} count={libraries.length} />
      ))}
    </section>
  )
}
