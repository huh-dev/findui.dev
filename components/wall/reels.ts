import { reducedMotionQuery } from '@/lib/reduced-motion'

/** Pixels a second when nobody touches it. Slow enough to read. */
const CALM = 24
/** Pixels a second right after a spin. */
const SPIN = 1500
/** How fast a reel gets back to its calm speed. */
const SETTLE = 2.6
/** Below this many pixels a second it stands still. */
const STILL = 0.5
/** A press that moves less than this is a click. */
const CLICK = 6

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(high, value))

type Grab = { at: number; from: number; time: number; moved: boolean }
type Card = { element: HTMLElement; at: number }
type Reel = {
  element: HTMLElement
  cards: Card[]
  /** All cards and the gaps between them. After this it repeats. */
  length: number
  /** Half of what can be seen of a wheel, along its edge. */
  half: number
  direction: 1 | -1
  offset: number
  speed: number
  hovered: boolean
  grab?: Grab
}

export type Reels = ReturnType<typeof createReels>

/**
 * Rolls the cards in each element without end. With `upright` a reel is a wheel seen from the front: its cards tilt back and
 * fade towards the top and bottom. Otherwise it is a flat row. It draws straight to the elements, so React does not render on every frame.
 */
export function createReels(elements: readonly HTMLElement[], { upright }: { upright: boolean }) {
  const reduced = reducedMotionQuery()
  const off = new AbortController()
  const { signal } = off
  let paused = false
  let held = false
  let frame = 0
  let last = 0

  const reels = elements.map<Reel>((element, i) => ({ element, cards: [], length: 1, half: 1, direction: i % 2 ? 1 : -1, offset: 0, speed: 0, hovered: false }))

  function measure(reel: Reel) {
    const { element } = reel
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0
    let at = 0
    reel.cards = Array.from(element.children, (child) => {
      const card = child as HTMLElement
      const size = upright ? card.offsetHeight : card.offsetWidth
      const middle = at + size / 2
      at += size + gap
      return { element: card, at: middle }
    })
    reel.length = Math.max(1, at)
    // A card may only jump from one end to the other where it cannot be seen.
    reel.half = Math.min(element.clientHeight * 0.62, reel.length / 2 - 20)
  }

  function draw({ cards, length, half, offset }: Reel) {
    const radius = half * 1.143
    for (const { element, at } of cards) {
      const place = ((((at + offset + length / 2) % length) + length) % length) - length / 2
      if (!upright) {
        element.style.transform = `translate3d(${place.toFixed(2)}px,-50%,0)`
        continue
      }
      const angle = place / radius
      const seen = between(0, (half - Math.abs(place)) / (half * 0.34), 1)
      element.style.transform = `translate3d(0,${(radius * Math.sin(angle)).toFixed(2)}px,${(radius * (Math.cos(angle) - 1)).toFixed(2)}px) rotateX(${(-angle).toFixed(4)}rad) translateY(-50%)`
      element.style.opacity = seen.toFixed(3)
      element.style.visibility = seen ? 'visible' : 'hidden'
    }
  }

  const goal = (reel: Reel) => (paused || held || reel.hovered || reduced.matches ? 0 : reel.direction * CALM)

  function tick(now: number) {
    // A hidden tab stops the clock, so never catch up on more than a moment.
    const seconds = Math.min(0.05, (now - (last || now)) / 1000)
    last = now
    let moving = false
    for (const reel of reels) {
      if (!reel.grab) {
        const wanted = goal(reel)
        reel.speed += (wanted - reel.speed) * (1 - Math.exp(-seconds * SETTLE))
        if (!wanted && Math.abs(reel.speed) < STILL) reel.speed = 0
        reel.offset = (reel.offset + reel.speed * seconds) % reel.length
      }
      moving ||= Boolean(reel.grab || reel.speed || goal(reel))
      draw(reel)
    }
    frame = moving ? requestAnimationFrame(tick) : 0
  }

  function wake() {
    if (frame) return
    last = 0
    frame = requestAnimationFrame(tick)
  }

  function listen(reel: Reel) {
    const { element } = reel
    const along = (event: PointerEvent) => (upright ? event.clientY : event.clientX)
    /** The click that ends a drag is not meant for what is under it. */
    let dragged = false

    element.addEventListener(
      'pointerenter',
      ({ pointerType }) => {
        reel.hovered = pointerType === 'mouse'
      },
      { signal },
    )
    element.addEventListener(
      'pointerleave',
      () => {
        reel.hovered = false
        wake()
      },
      { signal },
    )
    element.addEventListener(
      'pointerdown',
      (event) => {
        dragged = false
        if (event.button !== 0 || event.target instanceof HTMLInputElement) return
        reel.grab = { at: along(event), from: along(event), time: event.timeStamp, moved: false }
        wake()
      },
      { signal },
    )
    element.addEventListener(
      'pointermove',
      (event) => {
        const { grab } = reel
        if (!grab) return
        const at = along(event)
        if (!grab.moved && Math.abs(at - grab.from) > CLICK) {
          grab.moved = true
          element.setPointerCapture(event.pointerId)
        }
        if (grab.moved) {
          const by = at - grab.at
          reel.offset += by
          reel.speed = between(-3000, reel.speed * 0.6 + (by / Math.max(1, event.timeStamp - grab.time)) * 400, 3000)
        }
        grab.at = at
        grab.time = event.timeStamp
      },
      { signal },
    )
    const drop = () => {
      if (!reel.grab) return
      dragged = reel.grab.moved
      if (!dragged || reduced.matches) reel.speed = 0
      reel.grab = undefined
    }
    // On the window, because a press that has not moved yet can end outside the reel.
    window.addEventListener('pointerup', drop, { signal })
    window.addEventListener('pointercancel', drop, { signal })
    element.addEventListener(
      'click',
      (event) => {
        if (!dragged) return
        dragged = false
        event.preventDefault()
        event.stopPropagation()
      },
      { signal, capture: true },
    )
    element.addEventListener(
      'wheel',
      (event) => {
        const by = upright ? event.deltaY : event.deltaX
        // Zooming, and scrolling a window too low for the page, stay the browser's.
        if (!by || event.ctrlKey || (upright && document.documentElement.scrollHeight > window.innerHeight)) return
        event.preventDefault()
        reel.offset -= by * 0.6
        wake()
      },
      { signal, passive: false },
    )
  }

  const observer = new ResizeObserver(() => {
    for (const reel of reels) {
      measure(reel)
      draw(reel)
    }
  })
  for (const reel of reels) {
    measure(reel)
    draw(reel)
    listen(reel)
    observer.observe(reel.element)
  }
  reduced.addEventListener('change', wake, { signal })
  wake()

  return {
    /** Turns every reel fast. It slows down by itself. */
    spin() {
      if (reduced.matches || paused) return
      for (const reel of reels) reel.speed = reel.direction * SPIN
      wake()
    },
    setPaused(value: boolean) {
      paused = value
      wake()
    },
    /** Keeps the reels still while the cards come in. */
    setHeld(value: boolean) {
      held = value
      wake()
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      off.abort()
    },
  }
}
