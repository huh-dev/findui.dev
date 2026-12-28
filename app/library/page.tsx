import type { Metadata } from 'next'
import Link from 'next/link'
import shell from '@/components/characters/shell.module.css'
import { TopBar } from '@/components/characters/TopBar'
import { Footer } from '@/components/footer/Footer'
import { OwnerLink } from '@/components/library/add/OwnerLink'
import { Browse } from '@/components/library/Browse'
import s from '@/components/library/browse.module.css'
import { Results } from '@/components/library/Results'
import r from '@/components/library/results.module.css'
import { browse, type Choices } from '@/lib/catalog/browse'
import { libraryAddress, readFilters, type Filters } from '@/lib/catalog/filters'
import { isOwner } from '@/lib/owner/session'
import { pageMetadata } from '@/lib/seo'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/** The chosen framework, as it reads after "for". Null when none is chosen. */
function frameworkInWords({ framework }: Filters, choices: Choices) {
  if (!framework) return null
  if (framework === 'html') return 'any website'
  return choices.framework.flatMap((choice) => [choice, ...choice.more]).find(({ value }) => value === framework)?.label ?? null
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { total, filters, found, choices } = await browse(readFilters(await searchParams))
  const { framework, page } = filters
  const name = frameworkInWords(filters, choices)
  const count = (name ? found : total).toLocaleString('en')
  const path = libraryAddress({ framework, page })
  const metadata = pageMetadata({
    title: `${name ? `UI libraries for ${name}` : 'UI libraries for every framework'}${page > 1 ? `, page ${page}` : ''}`,
    description: name
      ? `Compare ${count} UI libraries that work with ${name}. See what each one looks like, what it has and what it costs.`
      : `Compare ${count} UI libraries for websites and apps. Choose your framework and see what each one looks like, what it has and what it costs.`,
    path,
  })
  // Every other choice is one of thousands of mixes of the same libraries, so only a framework has a page in search engines.
  return path === libraryAddress(filters) ? metadata : { ...metadata, alternates: null, robots: { index: false, follow: true } }
}

export default async function LibraryPage({ searchParams }: Props) {
  const [{ total, filters, found, libraries, next, choices }, owner] = await Promise.all([browse(readFilters(await searchParams)), isOwner()])
  const address = libraryAddress(filters)
  const name = frameworkInWords(filters, choices)
  return (
    <div className={shell.page}>
      <TopBar current="library" />
      <OwnerLink />
      <main id="main" className={s.main}>
        <h1>{name ? `UI libraries for ${name}` : 'UI libraries'}</h1>
        <p className={s.lead}>{name ? 'See what each one looks like, what it has and what it costs.' : `${total.toLocaleString('en')} libraries for websites and apps.`}</p>
        <Browse filters={filters} choices={choices} found={found} owner={owner}>
          {filters.page > 1 && (
            <p className={r.start}>
              <Link href={libraryAddress({ ...filters, page: 1 })}>Start from the first library</Link>
            </p>
          )}
          {libraries.length > 0 ? (
            <Results key={address} address={address} libraries={libraries} next={next} found={found} />
          ) : (
            <div className={r.none}>
              <h2>No libraries found</h2>
              <p>{filters.search ? `Nothing matches “${filters.search}” with these choices. Try the name or a shorter word, or start again.` : 'Nothing has all of this. Take one of the choices away.'}</p>
              <Link href="/library">Clear all choices</Link>
            </div>
          )}
        </Browse>
      </main>
      <Footer />
    </div>
  )
}
