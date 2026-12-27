import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** The id at the end of the address, or an empty string. The server does not know it, so there it is always empty. */
export function useHash(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => '',
  )
}

/** Changes the id in the address without moving the page or adding a step to the back button. */
export function replaceHash(id: string) {
  window.history.replaceState(null, '', id ? `#${id}` : window.location.pathname + window.location.search)
  // The browser only tells about changes that come from links.
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
