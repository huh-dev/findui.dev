import type { Metadata } from 'next'
import Link from 'next/link'
import shell from '@/components/characters/shell.module.css'
import { TopBar } from '@/components/characters/TopBar'
import { Footer } from '@/components/footer/Footer'
import { Browse } from '@/components/library/Browse'
import s from '@/components/library/browse.module.css'
import { Results } from '@/components/library/Results'
import r from '@/components/library/results.module.css'
import { browse } from '@/lib/catalog/browse'
import { libraryAddress, readFilters } from '@/lib/catalog/filters'

export const metadata: Metadata = {
  title: 'Library',
  description: 'Find a UI library for your framework. See what each one looks like, what it has and what it costs.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function LibraryPage({ searchParams }: Props) {
  const { total, filters, found, libraries, next, choices } = await browse(readFilters(await searchParams))
  const address = libraryAddress(filters)
  return (
    <div className={shell.page}>
      <TopBar current="library" />
      <main id="main" className={s.main}>
        <h1>Library</h1>
        <p className={s.lead}>{total.toLocaleString('en')} UI libraries for websites and apps.</p>
        <Browse filters={filters} choices={choices} found={found}>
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
              <p>{filters.search ? `Nothing matches “${filters.search}” with these choices. Try a shorter word, or start again.` : 'Nothing has all of this. Take one of the choices away.'}</p>
              <Link href="/library">Clear all choices</Link>
            </div>
          )}
        </Browse>
      </main>
      <Footer />
    </div>
  )
}
