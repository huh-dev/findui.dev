import { useSyncExternalStore } from 'react'
import { MOST_COMPARED } from '@/lib/catalog/compare'
import type { LibraryPicture } from '@/lib/catalog/picture-sizes'

/** A library that is ticked on /library. */
export type Pick = { id: string; name: string; picture?: LibraryPicture }

/** In this tab only, so the ticks are still there after a reload and two tabs do not change each other. */
const KEY = 'findui-compare'
const NONE: readonly Pick[] = []

let picks: readonly Pick[] | undefined
const listeners = new Set<() => void>()

const isPick = (one: unknown): one is Pick => typeof one === 'object' && one !== null && 'id' in one && typeof one.id === 'string' && 'name' in one && typeof one.name === 'string'

function read(): readonly Pick[] {
  if (picks) return picks
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '[]')
    picks = Array.isArray(saved) ? saved.filter(isPick).slice(0, MOST_COMPARED) : NONE
  } catch {
    picks = NONE
  }
  return picks
}

export function setPicks(next: readonly Pick[]) {
  picks = next.slice(0, MOST_COMPARED)
  try {
    sessionStorage.setItem(KEY, JSON.stringify(picks))
  } catch {
    // The browser blocks it. The ticks then last until the page is closed.
  }
  for (const listener of listeners) listener()
}

export const dropPick = (id: string) => setPicks(read().filter((one) => one.id !== id))
export const togglePick = (pick: Pick) => (read().some(({ id }) => id === pick.id) ? dropPick(pick.id) : setPicks([...read(), pick]))

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** The ticked libraries, in the order they were ticked. */
export const usePicks = () => useSyncExternalStore(subscribe, read, () => NONE)
