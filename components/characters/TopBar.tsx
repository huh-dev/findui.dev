'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { useRef } from 'react'
import { useThemeChange } from '@/components/theme-change/use-theme-change'
import { useMounted } from '@/lib/hooks/use-mounted'
import { Logo } from './Logo'
import s from './shell.module.css'
import { StarButton } from './StarButton'
import { useBarOnScrollUp } from './use-bar-on-scroll-up'
import { useGaze } from './use-gaze'

const PAGES = [
  { id: 'library', name: 'Library' },
  { id: 'docs', name: 'Docs' },
  { id: 'about', name: 'About' },
] as const

function ThemeButton() {
  const { resolvedTheme } = useTheme()
  const changeTheme = useThemeChange()
  // The theme is only known in the browser, so the first render has to match the server's.
  const dark = useMounted() && resolvedTheme === 'dark'
  return (
    <button
      type="button"
      className={s.theme}
      onClick={(event) => changeTheme(dark ? 'light' : 'dark', event.currentTarget)}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? <Moon size={16} aria-hidden="true" data-theme-icon /> : <Sun size={16} aria-hidden="true" data-theme-icon />}
    </button>
  )
}

export function TopBar({ current }: { current?: (typeof PAGES)[number]['id'] }) {
  const bar = useRef<HTMLElement>(null)
  useGaze(bar)
  useBarOnScrollUp()
  return (
    <header ref={bar} className={s.bar} data-top-bar>
      <Link href="/" className={s.logo} aria-label="findui, home">
        <Logo />
        <span>findui</span>
      </Link>
      <nav aria-label="Primary" className={s.links}>
        {PAGES.map(({ id, name }) => (
          <Link key={id} href={`/${id}`} aria-current={current === id ? 'page' : undefined}>
            {name}
          </Link>
        ))}
      </nav>
      <div className={s.right}>
        <StarButton />
        <ThemeButton />
      </div>
    </header>
  )
}
