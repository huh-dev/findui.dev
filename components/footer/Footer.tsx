import Image from 'next/image'
import Link from 'next/link'
import { Logo } from '@/components/characters/Logo'
import { REPO_URL } from '@/lib/github'
import { LIBRARIES } from '@/lib/libraries'
import { SectionLink } from './SectionLink'
import { Valley } from './Valley'
import s from './footer.module.css'

/** The end of every page except the front page: the prompt once more, in a valley between two mountains, and the links. */
export function Footer() {
  return (
    <footer className={s.footer}>
      <Valley />
      <div className={`${s.wrap} ${s.links}`}>
        <Link className={s.brand} href="/" aria-label="findui, home">
          <Logo />
          <span>findui</span>
        </Link>
        <nav aria-label="Footer">
          <div>
            <h3>UI libraries</h3>
            <ul className={s.libraries}>
              {LIBRARIES.map(({ id, name }) => (
                <li key={id}>
                  <SectionLink page="/library" id={id}>
                    {name}
                  </SectionLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Site</h3>
            <ul>
              <li>
                <Link href="/library">Library</Link>
              </li>
              <li>
                <Link href="/docs">Docs</Link>
              </li>
              <li>
                <SectionLink page="/docs" id="picks">
                  How it picks
                </SectionLink>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3>Project</h3>
            <ul>
              <li>
                <a href={REPO_URL}>GitHub</a>
              </li>
              <li>
                <a href={`${REPO_URL}/issues`}>Open an issue</a>
              </li>
            </ul>
          </div>
        </nav>
        <div className={s.bottom}>
          <small>© {new Date().getFullYear()} findui</small>
          <p className={s.license}>
            <SectionLink page="/docs" id="license">
              MIT license
            </SectionLink>
          </p>
          <p>
            Built by
            <a className={s.maker} href="https://x.com/huh__dev" target="_blank" rel="noopener noreferrer">
              <Image src="/footer/maker-huh.jpg" alt="" width={24} height={24} />
              <span>@huh__dev</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
