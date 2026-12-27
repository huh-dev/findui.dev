import { EASE_OUT_CSS } from '@/lib/ease'

/** Slow to leave and slow to arrive, so the eye can follow it across the page. */
const GLIDE = 'cubic-bezier(0.5, 0, 0.15, 1)'
/** Where the point of the cursor is in the logo's picture. */
const TIP = 0.12
const SHADOW = 'drop-shadow(0 1px 1px rgb(20 40 90 / 0.22))'

/** The logo flies down to the button, holds it while `pour` runs, and flies home again. The logo itself moves, so there is never a second one. */
export async function pressStart(logo: SVGElement, button: HTMLElement, pour: () => Promise<void>) {
  const from = logo.getBoundingClientRect()
  const to = button.getBoundingClientRect()
  const size = window.innerWidth < 700 ? 2.6 : 3.4
  const x = to.left + to.width * 0.72 - from.left - from.width * TIP
  const y = to.top + to.height * 0.56 - from.top - from.height * TIP
  const there = `translate(${x}px, ${y}px)`
  const over = { transform: `${there} scale(${size})`, filter: SHADOW }
  const pressing = { transform: `${there} scale(${size * 0.84})`, filter: SHADOW }

  const origin = logo.style.transformOrigin
  logo.style.transformOrigin = `${TIP * 100}% ${TIP * 100}%`
  const running: Animation[] = []
  const move = (element: Element, frames: Keyframe[], duration: number, easing: string, delay = 0) => {
    const animation = element.animate(frames, { duration, delay, easing, fill: 'both' })
    running.push(animation)
    return animation.finished
  }

  try {
    await move(logo, [{ transform: 'none' }, { transform: `translate(${x * 0.4}px, ${y * 0.75}px) scale(${size})`, filter: SHADOW, offset: 0.55 }, over], 640, GLIDE, 160)
    void move(button, [{ transform: 'none' }, { transform: 'scale(0.93)' }], 90, 'ease-out')
    await move(logo, [over, pressing], 90, 'ease-out')
    await pour()
    await Promise.all([
      move(button, [{ transform: 'scale(0.93)' }, { transform: 'none' }], 300, EASE_OUT_CSS),
      move(logo, [pressing, { ...over, offset: 0.15 }, { transform: 'none' }], 760, GLIDE),
    ])
  } finally {
    for (const animation of running) animation.cancel()
    logo.style.transformOrigin = origin
  }
}
