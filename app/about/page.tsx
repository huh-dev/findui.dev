import { Heart } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import shell from '@/components/characters/shell.module.css'
import { TopBar } from '@/components/characters/TopBar'
import { Trio } from '@/components/characters/Trio'
import { Footer } from '@/components/footer/Footer'
import { REPO_URL, SPONSOR_URL } from '@/lib/github'
import { LIBRARIES } from '@/lib/libraries'
import s from './about.module.css'

export const metadata: Metadata = { title: 'About', description: 'What findui is, who maintains it and how to sponsor it.' }

const free = LIBRARIES.filter(({ price }) => price.startsWith('Free,')).length
const withoutReact = LIBRARIES.filter(({ needs }) => !needs.some((need) => need.startsWith('React'))).map(({ name }) => name)
const withoutReactNames = new Intl.ListFormat('en').format(withoutReact)

export default function AboutPage() {
  return (
    <div className={shell.page}>
      <TopBar current="about" />
      <main id="main" className={s.main}>
        <header className={s.intro}>
          <Trio />
          <h1>About findui</h1>
          <p>findui helps your coding agent find the UI library that fits your project.</p>
        </header>

        <section>
          <h2>What it does</h2>
          <p>
            There are many UI libraries, and each one is made for something different. One is good at dashboards, another at landing pages, and a third only works with a certain version of React or Tailwind CSS.
          </p>
          <p>
            findui puts {LIBRARIES.length} of them in one prompt. For each library it says what it is good at, what it needs, what it costs and when to skip it. You copy the prompt from the <Link href="/">front page</Link> and paste it into your coding agent.
          </p>
        </section>

        <section>
          <h2>How your agent picks</h2>
          <p>
            The agent reads your project first: the framework, the styling and any UI library you already use. Then it compares that with the list and chooses one library.
          </p>
          <p>
            It tells you which one it picked, why, and what it costs. Nothing is installed before your yes. After the install, it checks that the library works.
          </p>
        </section>

        <section>
          <h2>The libraries</h2>
          <p>
            {free} of the {LIBRARIES.length} are free. The rest have free parts and charge for more. Most of them need React, and {withoutReactNames} work without it.
          </p>
          <p>
            If you would rather choose yourself, you can compare them all in the <Link href="/library">library</Link> or read more in the <Link href="/docs">docs</Link>.
          </p>
        </section>

        <section>
          <h2>Free and open source</h2>
          <p>
            findui costs nothing to use. The code is on <a href={REPO_URL}>GitHub</a> under the MIT license, so you can use it, change it and share it. If you find a bug or know a UI library that should be here, <a href={`${REPO_URL}/issues`}>open an issue</a>.
          </p>
        </section>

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
      </main>
      <Footer />
    </div>
  )
}
