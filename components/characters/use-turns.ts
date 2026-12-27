import { useEffect, useState } from 'react'
import { reducedMotionQuery } from '@/lib/reduced-motion'

const TURN_MS = 2600

/** Gives `count` things a turn each, ends back at the first and stops there. It waits while held, and never starts with reduced motion. */
export function useTurns(count: number) {
  const [turn, setTurn] = useState(0)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (held || turn >= count) return
    const reduced = reducedMotionQuery()
    let timer = 0
    const start = () => {
      window.clearTimeout(timer)
      if (!reduced.matches) timer = window.setTimeout(() => setTurn(turn + 1), TURN_MS)
    }
    start()
    reduced.addEventListener('change', start)
    return () => {
      window.clearTimeout(timer)
      reduced.removeEventListener('change', start)
    }
  }, [count, held, turn])

  return {
    now: turn % count,
    before: turn === 0 ? null : (turn - 1) % count,
    hold: () => setHeld(true),
    release: () => setHeld(false),
  }
}
