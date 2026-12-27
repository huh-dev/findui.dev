'use client'

import { useTheme } from 'next-themes'
import { flushSync } from 'react-dom'
import './theme-change.css'

let latest: ViewTransition | undefined

/** Switches between light and dark. The new theme spreads out from `origin`; the motion itself is in theme-change.css. */
export function useThemeChange() {
  const { setTheme } = useTheme()
  return (theme: 'light' | 'dark', origin: Element) => {
    if (!document.startViewTransition) {
      setTheme(theme)
      return
    }
    const root = document.documentElement
    const box = origin.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    // Far enough to reach the corner furthest away.
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    root.style.setProperty('--theme-x', `${x}px`)
    root.style.setProperty('--theme-y', `${y}px`)
    root.style.setProperty('--theme-reach', `${reach}px`)
    root.dataset.themeChange = 'start'

    const change = document.startViewTransition(() => {
      root.dataset.themeChange = 'spread'
      // The browser takes its picture of the new theme right after this, so it has to be on the page by then.
      flushSync(() => setTheme(theme))
    })
    latest = change
    // A newer change, or a click on a link, cuts this one short. The theme is set either way.
    change.ready.catch(() => {})
    change.finished.finally(() => {
      if (latest === change) delete root.dataset.themeChange
    })
  }
}
