'use client'

import { useEffect } from 'react'

let counted = false

/** Someone who reloads, goes back or comes from another page of the site is still on the same visit. */
function isNewVisit() {
  const [navigation] = performance.getEntriesByType('navigation')
  if (navigation instanceof PerformanceNavigationTiming && navigation.type !== 'navigate') return false
  return !document.referrer || new URL(document.referrer).origin !== window.location.origin
}

/** Counts a visit once somebody sees the page. It stores nothing in the browser. */
export function CountVisit() {
  useEffect(() => {
    const count = () => {
      // A page that opens in the background, or that the browser loads ahead, is not seen yet.
      if (counted || document.visibilityState !== 'visible') return
      counted = true
      if (isNewVisit()) fetch('/api/visits', { method: 'POST', keepalive: true }).catch(() => {})
    }
    count()
    document.addEventListener('visibilitychange', count)
    return () => document.removeEventListener('visibilitychange', count)
  }, [])

  return null
}
