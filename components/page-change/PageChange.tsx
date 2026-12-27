'use client'

import { useEffect } from 'react'
import './page-change.css'

const ACTIVE = ':active-view-transition'
const isChanging = () => CSS.supports(`selector(${ACTIVE})`) && document.documentElement.matches(ACTIVE)

function finishChange() {
  for (const animation of document.documentElement.getAnimations({ subtree: true })) {
    const { effect } = animation
    if (effect instanceof KeyframeEffect && effect.pseudoElement?.startsWith('::view-transition')) animation.finish()
  }
}

/** Tells page-change.css how the visitor got to the page. The motion itself is there. */
export function PageChange() {
  useEffect(() => {
    const root = document.documentElement
    let clicks = 0
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return
      const click = ++clicks
      // The browser does not hit-test a page that is part of a transition, so a click then lands on <html> or <body>.
      if (event.target === root || event.target === document.body) {
        if (!isChanging()) return
        const { clientX, clientY } = event
        // The change can still be starting, so look again on every frame until it is over.
        const passOn = () => {
          // Someone who clicked again meant the newer click.
          if (click !== clicks) return
          if (isChanging()) {
            finishChange()
            requestAnimationFrame(passOn)
            return
          }
          document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('a, button')?.click()
        }
        passOn()
        return
      }
      const link = event.target.closest<HTMLAnchorElement>('a[href^="/"]:not([download])')
      // A link to the page you are on, or one opened in a new tab, changes nothing here.
      if (!link || link.pathname === window.location.pathname || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      document.getElementById('main')?.setAttribute('data-leaving', '')
      root.dataset.pageChange = 'link'
      root.toggleAttribute('data-page-scrolled', window.scrollY > 0 && !('barShown' in root.dataset))
    }
    const onHistory = () => {
      root.dataset.pageChange = 'history'
    }
    // Capture, so <html> is marked before the router starts.
    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', onHistory, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', onHistory, true)
    }
  }, [])

  return null
}
