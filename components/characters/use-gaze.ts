import { useEffect, type RefObject } from 'react'

/** Turns the eyes of every character inside `root` towards the pointer. A tilted character sets data-angle, in radians. */
export function useGaze(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0
    let pointer = { x: 0, y: 0 }

    const look = () => {
      frame = 0
      for (const svg of root.current?.querySelectorAll<SVGElement>('[data-gaze]') ?? []) {
        const box = svg.getBoundingClientRect()
        if (box.bottom < 0 || box.top > window.innerHeight) continue
        const dx = pointer.x - box.left - box.width / 2
        const dy = pointer.y - box.top - box.height / 2
        const distance = Math.hypot(dx, dy) || 1
        const pull = Math.min(1, distance / (box.width * 0.6)) / distance
        const angle = -Number(svg.closest<HTMLElement>('[data-angle]')?.dataset.angle ?? 0)
        const x = (dx * Math.cos(angle) - dy * Math.sin(angle)) * pull
        const y = (dx * Math.sin(angle) + dy * Math.cos(angle)) * pull
        svg.style.setProperty('--look-x', x.toFixed(2))
        svg.style.setProperty('--look-y', y.toFixed(2))
      }
    }
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY }
      frame ||= requestAnimationFrame(look)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [root])
}
