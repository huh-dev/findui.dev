import type { Copy } from '@/lib/skill'

const counted = new Set<Copy>()

/** Counts a copy that worked. Someone who presses the same button again before they leave is counted once. */
export function countCopy(what: Copy) {
  if (counted.has(what)) return
  counted.add(what)
  fetch('/api/copies', { method: 'POST', body: what, keepalive: true }).catch(() => {})
}
