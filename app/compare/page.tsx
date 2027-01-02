import type { Metadata } from 'next'
import Link from 'next/link'
import shell from '@/components/characters/shell.module.css'
import { TopBar } from '@/components/characters/TopBar'
import { ChangeLibraries, CopyLink } from '@/components/compare/Actions'
import s from '@/components/compare/compare.module.css'
import { Comparison } from '@/components/compare/Comparison'
import { Footer } from '@/components/footer/Footer'
import l from '@/components/library/library.module.css'
import { getCompared } from '@/lib/catalog/browse'
import { compareAddress, LEAST_COMPARED, MOST_COMPARED, readCompared } from '@/lib/catalog/compare'
import { libraryAddress } from '@/lib/catalog/filters'
import { pageMetadata } from '@/lib/seo'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }
type Compared = Awaited<ReturnType<typeof getCompared>>

const inWords = new Intl.ListFormat('en-GB')
const namesOf = (libraries: Compared) => inWords.format(libraries.map(({ name }) => name))

async function read(searchParams: Props['searchParams']) {
  const ids = readCompared((await searchParams).ids)
  const found = await getCompared(ids)
  return { libraries: found.slice(0, MOST_COMPARED), gone: ids.length - found.length, tooMany: found.length > MOST_COMPARED }
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { libraries } = await read(searchParams)
  const enough = libraries.length >= LEAST_COMPARED
  const metadata = pageMetadata({
    title: enough ? `Compare ${namesOf(libraries)}` : 'Compare UI libraries',
    description: 'UI libraries next to each other: what they look like, what they have, what they need and what they cost.',
    path: compareAddress(libraries.map(({ id }) => id)),
  })
  // There is no end to the combinations, and every library already has a page of its own.
  return { ...metadata, alternates: null, robots: { index: false, follow: true } }
}

/** What someone with an old or a very long link should know. */
function noteFor(gone: number, tooMany: boolean) {
  if (tooMany) return `You can compare ${MOST_COMPARED} at a time, so these are the first ${MOST_COMPARED} in this link.`
  if (gone === 1) return 'One library in this link is not on findui. It may have been removed, or the address has a typing mistake.'
  if (gone > 1) return `${gone} libraries in this link are not on findui. They may have been removed, or the address has a typing mistake.`
  return null
}

/** The list for a framework that all of them work in, when there is one. */
function listFor([first, ...rest]: Compared) {
  const shared = first?.groups.flatMap(({ frameworks }) => frameworks).find(({ id }) => rest.every(({ groups }) => groups.some(({ frameworks }) => frameworks.some((one) => one.id === id))))
  return libraryAddress({ framework: shared?.id ?? '' })
}

export default async function ComparePage({ searchParams }: Props) {
  const { libraries, gone, tooMany } = await read(searchParams)
  const [only] = libraries
  const picks = libraries.map(({ id, name, pictures }) => ({ id, name, picture: pictures[0] }))
  const list = listFor(libraries)
  const note = noteFor(gone, tooMany)
  return (
    <div className={shell.page}>
      <TopBar current="library" />
      {libraries.length < LEAST_COMPARED ? (
        <main id="main" className={`${l.main} ${l.missing}`}>
          <h1>{only ? `Only ${only.name} is left to compare` : 'Nothing to compare yet'}</h1>
          <p>{only ? 'Choose one or two more in the library.' : `Tick ${LEAST_COMPARED} or ${MOST_COMPARED} libraries in the list to see them next to each other.`}</p>
          <ChangeLibraries libraries={picks} address={list} className={l.website}>
            Choose libraries
          </ChangeLibraries>
        </main>
      ) : (
        <main id="main" className={s.main}>
          <nav aria-label="Breadcrumb">
            <ol className={s.crumbs}>
              <li>
                <Link href="/library">Library</Link>
              </li>
              <li aria-current="page">Compare</li>
            </ol>
          </nav>
          <div className={s.top}>
            <h1 id="compared" tabIndex={-1}>
              {namesOf(libraries)}
            </h1>
            <div className={s.actions}>
              <ChangeLibraries libraries={picks} address={list} className={s.action}>
                {libraries.length < MOST_COMPARED ? 'Add a library' : 'Change libraries'}
              </ChangeLibraries>
              <CopyLink ids={picks.map(({ id }) => id)} />
            </div>
          </div>
          {note && <p className={s.note}>{note}</p>}
          <Comparison libraries={libraries} />
        </main>
      )}
      <Footer />
    </div>
  )
}
