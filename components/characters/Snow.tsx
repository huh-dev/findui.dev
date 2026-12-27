'use client'

import { useLayoutEffect, useRef } from 'react'
import { reducedMotionQuery } from '@/lib/reduced-motion'
import s from './home.module.css'
import { SNOW, snowHeight, snowScale } from './snow-shape'

function lattice(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

function noise(x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi))
  const v = (y - yi) ** 2 * (3 - 2 * (y - yi))
  const top = lattice(xi, yi) * (1 - u) + lattice(xi + 1, yi) * u
  const bottom = lattice(xi, yi + 1) * (1 - u) + lattice(xi + 1, yi + 1) * u
  return top * (1 - v) + bottom * v
}

const rough = (x: number, y: number) => noise(x / 34, y / 34) * 0.5 + noise(x / 13, y / 13) * 0.3 + noise(x / 4, y / 4) * 0.2

/** Snow lit from the upper left: the slope of the noise decides how bright each grain is. */
function paint(canvas: HTMLCanvasElement, seed: number, scale: number) {
  const context = canvas.getContext('2d')
  if (!context) return
  const { width, height } = canvas
  const density = width / SNOW.width
  const image = context.createImageData(width, height)
  for (let px = 0; px < width; px++) {
    const x = px / density
    const base = snowHeight(x, scale)
    if (base < 0.5) continue
    const top = SNOW.height - base - (rough(x + seed, 7) - 0.5) * 12 * scale
    for (let py = Math.max(0, Math.floor(top * density)); py < height; py++) {
      const y = py / density
      const depth = y - top
      const slope = rough(x + seed, y) - rough(x + seed + 1.2, y + 1.6)
      const light = 232 + slope * 150 + 16 * Math.exp(-depth / 7) - depth * 0.3
      const at = (py * width + px) * 4
      image.data[at] = light - 5
      image.data[at + 1] = light
      image.data[at + 2] = light + 12
      image.data[at + 3] = Math.min(1, depth * density) * Math.min(1, base / 3) * 255
    }
  }
  context.putImageData(image, 0, 0)
}

/** Painting is slow, so what is painted once is kept for the next visit to the page. */
const painted = new Map<string, HTMLCanvasElement>()

/** Safari has no idle callback. */
const whenIdle = (run: () => void) => {
  if (!('requestIdleCallback' in window)) {
    const timer = setTimeout(run, 700)
    return () => clearTimeout(timer)
  }
  const id = requestIdleCallback(run, { timeout: 1500 })
  return () => cancelIdleCallback(id)
}

export function Snow({ side }: { side: 'left' | 'right' }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const scale = snowScale(window.innerWidth)
    const key = `${side} ${scale}`
    const show = (from: HTMLCanvasElement) => canvas.getContext('2d')?.drawImage(from, 0, 0)
    const kept = painted.get(key)
    if (kept) {
      show(kept)
      return
    }
    return whenIdle(() => {
      const fresh = document.createElement('canvas')
      fresh.width = canvas.width
      fresh.height = canvas.height
      paint(fresh, side === 'left' ? 11 : 263, scale)
      painted.set(key, fresh)
      show(fresh)
      if (!reducedMotionQuery().matches) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' })
    })
  }, [side])
  return <canvas ref={ref} width={SNOW.width * 2} height={SNOW.height * 2} className={s.snow} data-side={side} aria-hidden="true" />
}
