'use client'

import { useEffect, useRef } from 'react'
import { CopyButton } from '@/components/characters/CopyButton'
import { createMist } from './mist'
import s from './footer.module.css'

const REDUCED = '(prefers-reduced-motion: reduce)'

/** The prompt once more, between two mountains. The valley is full of mist that drifts off when the reader arrives. The
    pointer clears it, and copying the prompt blows it away. Without JavaScript there are only the mountains. */
export function Valley() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const mist = useRef<ReturnType<typeof createMist>>(null)

  useEffect(() => {
    const element = canvas.current
    const area = element?.parentElement
    if (!element || !area) return
    const reduced = window.matchMedia(REDUCED)
    const valley = createMist(element)
    mist.current = valley
    let arrived = false

    // Filled only once we know it is off the screen, so mountains that are already in view never disappear.
    const observer = new IntersectionObserver(
      ([entry]) => {
        valley.show(entry.isIntersecting)
        if (arrived || reduced.matches) return
        if (entry.intersectionRatio >= 0.35) {
          arrived = true
          if (element.dataset.waiting !== undefined) valley.open()
          delete element.dataset.waiting
        } else if (!entry.isIntersecting) {
          element.dataset.waiting = ''
          valley.fill()
        }
      },
      { threshold: [0, 0.35] },
    )
    const sizes = new ResizeObserver(valley.measure)
    const theme = new MutationObserver(valley.measure)
    const onMove = ({ clientX, clientY }: PointerEvent) => {
      if (reduced.matches) return
      const { left, top } = element.getBoundingClientRect()
      valley.point({ x: clientX - left, y: clientY - top })
    }
    const onLeave = () => {
      if (!reduced.matches) valley.point(undefined)
    }
    const onPreference = () => {
      if (reduced.matches) valley.rest()
    }

    valley.measure()
    observer.observe(element)
    sizes.observe(element)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    area.addEventListener('pointermove', onMove, { passive: true })
    area.addEventListener('pointerleave', onLeave)
    area.addEventListener('pointercancel', onLeave)
    reduced.addEventListener('change', onPreference)
    return () => {
      valley.show(false)
      mist.current = null
      observer.disconnect()
      sizes.disconnect()
      theme.disconnect()
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
      area.removeEventListener('pointercancel', onLeave)
      reduced.removeEventListener('change', onPreference)
    }
  }, [])

  const blow = (button: DOMRect) => {
    if (!canvas.current || window.matchMedia(REDUCED).matches) return
    const { left, top } = canvas.current.getBoundingClientRect()
    mist.current?.gust({ x: button.left + button.width / 2 - left, y: button.top + button.height / 2 - top })
  }

  return (
    <div>
      <div className={s.valley} aria-hidden="true" />
      <canvas ref={canvas} className={s.mist} aria-hidden="true" />
      <section className={`${s.wrap} ${s.say}`} aria-labelledby="closing-title">
        <h2 id="closing-title">Let your agent pick the UI library</h2>
        <p>It reads your project first, then names the library that fits.</p>
        <CopyButton small onCopied={blow} />
      </section>
    </div>
  )
}
