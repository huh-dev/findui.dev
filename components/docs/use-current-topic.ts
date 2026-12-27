import { useEffect, useState } from 'react'
import { TOPICS } from '@/lib/docs'

/** How far down the window a section has to start before it counts as the one being read. A followed link stops 82px down, below the top bar. */
const LINE = 100

/** The section at the top of the window, or null above the first one. */
export function useCurrentTopic() {
  const [current, setCurrent] = useState<string | null>(null)
  useEffect(() => {
    let frame = 0
    const topOf = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity

    const read = () => {
      frame = 0
      let id = TOPICS.findLast((topic) => topOf(topic.id) < LINE)?.id ?? null
      const followed = TOPICS.find((topic) => topic.id === window.location.hash.slice(1))
      // Two short sections can share a row. Then the link that was followed decides, or else the first one.
      if (id) {
        const top = topOf(id)
        const row = TOPICS.filter((topic) => topOf(topic.id) === top)
        id = (row.find((topic) => topic.id === followed?.id) ?? row[0])?.id ?? id
      }
      // The last sections are too short to reach the top, so there the link that was followed decides.
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        id = followed && topOf(followed.id) >= 0 ? followed.id : (TOPICS.at(-1)?.id ?? null)
      }
      setCurrent(id)
    }
    const onChange = () => {
      frame ||= requestAnimationFrame(read)
    }
    onChange()
    window.addEventListener('scroll', onChange, { passive: true })
    window.addEventListener('resize', onChange)
    window.addEventListener('hashchange', onChange)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onChange)
      window.removeEventListener('resize', onChange)
      window.removeEventListener('hashchange', onChange)
    }
  }, [])
  return current
}
