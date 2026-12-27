import type { Metadata } from 'next'
import shell from '@/components/characters/shell.module.css'
import { TopBar } from '@/components/characters/TopBar'
import { Gallery } from '@/components/library/Gallery'
import { MoreLibraries } from '@/components/library/MoreLibraries'
import s from '@/components/library/gallery.module.css'
import { Footer } from '@/components/footer/Footer'
import { getPictures } from '@/lib/catalog/pictures'
import { hasDatabase } from '@/lib/db'
import { LIBRARIES } from '@/lib/libraries'

export const metadata: Metadata = {
  title: 'Library',
  description: `Compare ${LIBRARIES.length} UI libraries: what each one is good at, what it needs, what it costs and when to skip it.`,
}

export default async function LibraryPage() {
  // Without a database the tiles are there without their pictures.
  const pictures = hasDatabase() ? await getPictures() : new Map()
  return (
    <div className={shell.page}>
      <TopBar current="library" />
      <main id="main" className={s.main}>
        <h1 className={s.title}>Library</h1>
        <p className={s.meta}>
          {LIBRARIES.length} UI libraries with pictures, the most used first. {hasDatabase() && <a href="#frameworks">See all frameworks</a>}
        </p>
        <Gallery pictures={Object.fromEntries(LIBRARIES.map(({ id }) => [id, pictures.get(id) ?? []]))} />
        <MoreLibraries />
      </main>
      <Footer />
    </div>
  )
}
