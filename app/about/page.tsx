import { Heart } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { connection } from 'next/server'
import shell from '@/components/characters/shell.module.css'
import { TopBar } from '@/components/characters/TopBar'
import { Trio } from '@/components/characters/Trio'
import { Footer } from '@/components/footer/Footer'
import tag from '@/components/library/most-used.module.css'
import { Board } from '@/components/visits/Board'
import { REPO_URL, SPONSOR_URL } from '@/lib/github'
import { LIBRARY_COUNT, pageMetadata } from '@/lib/seo'
import { getVisits } from '@/lib/visits'
import s from './about.module.css'

export const metadata: Metadata = pageMetadata({
  title: 'About',
  description: 'findui helps your coding agent find the UI library that fits your project and design. Read how it picks, what is in the catalog and who maintains it.',
  path: '/about',
})

const PROJECTS = [
  {
    name: 'Build Worthy Ideas',
    url: 'https://buildworthyideas.com',
    icon: '/about/build-worthy-ideas.svg',
    text: 'A list of app, SaaS and software ideas you can take and build. Each one says who needs it and where to find customers.',
    usedFindui: true,
  },
  {
    name: 'shipd',
    url: 'https://shipd.today',
    icon: '/about/shipd.svg',
    text: 'A place for indie makers to post what they shipped today, with revenue verified by Stripe.',
    usedFindui: true,
  },
  {
    name: 'bloodtrail',
    url: 'https://bloodtrail.dev',
    icon: '/about/bloodtrail.svg',
    text: 'Open source session replay for your own app. When something breaks, watch the clicks that led to it.',
    usedFindui: false,
  },
  {
    name: 'bloodicons',
    url: 'https://bloodicons.com',
    icon: '/about/bloodicons.svg',
    text: 'Over 500 solid icons that bleed, free and open source. They work anywhere that can show an SVG.',
    usedFindui: false,
  },
]

export default async function AboutPage() {
  // Without this the build would keep one number until the next deploy.
  await connection()
  const visits = await getVisits()
  return (
    <div className={shell.page}>
      <TopBar current="about" />
      <main id="main" className={s.main}>
        <header className={s.intro}>
          <Trio />
          <h1>About findui</h1>
          <p>findui helps your coding agent find the UI library that fits your project and the design you want.</p>
        </header>

        <section>
          <h2>What it does</h2>
          <p>
            Ask a coding agent for a UI library, and it often picks one it remembers. That is not always the one that fits. One library is good at dashboards, another at landing pages, and a third only works with a certain version of your framework.
          </p>
          <p>
            findui gives your agent a catalog to choose from. For each library it says what it is good at, what it looks like, what it needs, what it costs and when to skip it. Add the skill or copy the prompt from the <Link href="/">front page</Link>, and your agent searches the catalog for you.
          </p>
        </section>

        <section>
          <h2>How your agent picks</h2>
          <p>
            The agent reads your project first: the framework, the styling and any UI library you already use. Then it looks at the design you want. You can describe it in your own words, or share a screenshot, a website, a Figma file or a DESIGN.md file.
          </p>
          <p>
            It shows you its pick and up to two real alternatives, with the reason, the price, the downside and a link to pictures of each. If you want something else, say so and it searches again. Nothing is installed before your yes, unless you say “just find one for me”.
          </p>
          <p>
            After the install, it puts your colors and type into the library and checks that it works. You also get a page in your own project that shows every component you now have.
          </p>
        </section>

        <section>
          <h2>The libraries</h2>
          <p>
            The catalog has {LIBRARY_COUNT} UI libraries, and most of them are free. They cover websites and apps, from React, Vue, Svelte and Angular to Flutter, SwiftUI and plain HTML.
          </p>
          <p>
            If you would rather choose yourself, you can see and compare them all in the <Link href="/library">library</Link>. The <Link href="/docs">docs</Link> explain the rest.
          </p>
        </section>

        <section>
          <h2>Free and open source</h2>
          <p>
            findui costs nothing to use. The code is on <a href={REPO_URL} target="_blank" rel="noopener noreferrer">GitHub</a> under the MIT license, so you can use it, change it and share it. If you find a bug or know a UI library that should be here, <a href={`${REPO_URL}/issues`}>open an issue</a>.
          </p>
        </section>

        {visits && (
          <section className={s.visits}>
            <h2>Visits so far</h2>
            <Board count={visits.count} />
            <p>That is how many times people and AI agents have visited findui since {visits.since}.</p>
          </section>
        )}

        <section className={s.maintainer}>
          <Image src="/footer/maker-huh.jpg" alt="" width={72} height={72} />
          <h2>Who maintains it</h2>
          <p>
            findui is built and maintained by{' '}
            <a href="https://x.com/huh__dev" target="_blank" rel="noopener noreferrer">
              @huh__dev
            </a>
            . If it is useful to you, you can sponsor the work on it.
          </p>
          <a className={s.sponsor} href={SPONSOR_URL} target="_blank" rel="noopener noreferrer">
            <Heart size={18} aria-hidden="true" />
            Sponsor findui
          </a>
        </section>

        <section>
          <h2>Other projects by @huh__dev</h2>
          <ul className={s.projects}>
            {PROJECTS.map(({ name, url, icon, text, usedFindui }) => (
              <li key={url}>
                <Image src={icon} alt="" width={48} height={48} unoptimized />
                <div>
                  <div className={s.name}>
                    <h3>
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {name}
                      </a>
                    </h3>
                    {usedFindui && <span className={tag.badge}>Used findui</span>}
                  </div>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  )
}
