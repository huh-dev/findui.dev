import Link from 'next/link'
import shell from '@/components/characters/shell.module.css'
import { TopBar } from '@/components/characters/TopBar'
import { Footer } from '@/components/footer/Footer'
import s from '@/components/library/library.module.css'

export default function NoLibrary() {
  return (
    <div className={shell.page}>
      <TopBar current="library" />
      <main id="main" className={`${s.main} ${s.missing}`}>
        <h1>No library here</h1>
        <p>It may have been removed, or the address has a typing mistake.</p>
        <Link className={s.website} href="/library">
          See all libraries
        </Link>
      </main>
      <Footer />
    </div>
  )
}
