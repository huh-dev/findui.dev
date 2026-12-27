/** When the first card leaves the button. By then the button itself has arrived. */
const FIRST = 230
/** Between one card and the next. */
const GAP = 38
const FLIGHT = 760
const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

const middle = (box: DOMRect) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 })

/** The button gives a small push, and the logos look out of it. */
function push(button: HTMLElement) {
  button.animate([{ transform: 'none' }, { transform: 'scale(0.95, 0.9)', offset: 0.3 }, { transform: 'scale(1.03, 1.05)', offset: 0.6 }, { transform: 'none' }], {
    duration: 520,
    delay: 120,
    easing: 'ease-out',
  })
  const logos = button.querySelectorAll('img')
  logos.forEach((logo, i) => {
    const out = Math.abs(i - (logos.length - 1) / 2)
    logo.animate([{ transform: 'translateY(8px) scale(0.7)', offset: 0 }], { duration: 420, delay: 180 + out * 45, easing: SPRING, fill: 'backwards' })
  })
}

/**
 * Every card that can be seen comes out from behind the button and goes to its place, the nearest first.
 * reels.ts moves the card itself, so this moves what is on it. Resolves when the last one is there.
 */
export async function deal(cards: readonly HTMLElement[], button: HTMLElement) {
  const from = middle(button.getBoundingClientRect())
  const flights = cards
    .filter((card) => card.style.visibility !== 'hidden')
    .map((card) => ({ face: card.firstElementChild, box: card.getBoundingClientRect() }))
    .filter(({ box }) => box.right > 0 && box.left < window.innerWidth && box.bottom > 0 && box.top < window.innerHeight)
    .map(({ face, box }) => {
      const to = middle(box)
      return { face, x: from.x - to.x, y: from.y - to.y }
    })
    .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))

  push(button)
  await Promise.allSettled(
    flights.map(({ face, x, y }, i) => {
      const tilt = x > 0 ? 1 : -1
      return face?.animate(
        [
          { opacity: 0, transform: `translate(${x}px, ${y}px) scale(0.16) rotate(${tilt * 14}deg)` },
          { opacity: 1, offset: 0.14 },
          // Out to the side first, so it does not pass behind the text.
          { opacity: 1, transform: `translate(${x * 0.4}px, ${y * 0.8}px) scale(0.66) rotate(${tilt * -7}deg)`, offset: 0.44 },
          { opacity: 1, transform: 'none' },
        ],
        { duration: FLIGHT, delay: FIRST + i * GAP, easing: 'cubic-bezier(0.3, 0.1, 0.2, 1)', fill: 'backwards' },
      ).finished
    }),
  )
}
