'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { Logo } from '@/components/characters/Logo'
import { useGaze } from '@/components/characters/use-gaze'
import { createMist } from './mist'
import s from './footer.module.css'

const REDUCED = '(prefers-reduced-motion: reduce)'

/** The name between two mountains. The valley is full of mist that drifts off when the reader arrives, and the pointer
    clears it. Without JavaScript there are only the mountains. */
export function Valley() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const name = useRef<HTMLHeadingElement>(null)
  useGaze(name)

  useEffect(() => {
    const element = canvas.current
    const area = element?.parentElement
    if (!element || !area) return
    const reduced = window.matchMedia(REDUCED)
    const valley = createMist(element)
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
      observer.disconnect()
      sizes.disconnect()
      theme.disconnect()
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
      area.removeEventListener('pointercancel', onLeave)
      reduced.removeEventListener('change', onPreference)
    }
  }, [])

  return (
    <div>
      <div className={s.valley} aria-hidden="true" />
      <canvas ref={canvas} className={s.mist} aria-hidden="true" />
      <section className={`${s.wrap} ${s.say}`} aria-labelledby="closing-title">
        <h2 ref={name} id="closing-title">
          <Link className={s.name} href="/" aria-label="findui, home">
            <Logo />
            <span>findui</span>
          </Link>
        </h2>
        <p>Finds the best UI library for your framework.</p>
      </section>
    </div>
  )
}
