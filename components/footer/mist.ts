/** The mist in the footer's valley. It is drawn small, one pixel per CELL, and the stylesheet stretches it soft. */

const CELL = { small: 5, large: 7 } as const
/** Seconds. The mist opens, drifts on for a moment and then lies still. */
const OPENS = 1.2
const SETTLES = 0.9
const GUST = 0.85
/** How far around the pointer it clears, in pixels. */
const REACH = 130

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const easeOut = (t: number) => 1 - (1 - t) ** 4

/** Random values on a 256 by 256 grid that repeats, made once, because every frame reads them many times. */
const SIDE = 256
let grid: Float32Array | undefined
function lattice() {
  if (grid) return grid
  grid = new Float32Array(SIDE * SIDE)
  for (let i = 0; i < grid.length; i++) {
    const n = Math.sin((i % SIDE) * 127.1 + Math.floor(i / SIDE) * 311.7) * 43758.5453
    grid[i] = n - Math.floor(n)
  }
  return grid
}

function noise(values: Float32Array, x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const u = fx * fx * (3 - 2 * fx)
  const left = xi & (SIDE - 1)
  const right = (xi + 1) & (SIDE - 1)
  const top = (yi & (SIDE - 1)) * SIDE
  const bottom = ((yi + 1) & (SIDE - 1)) * SIDE
  return mix(mix(values[top + left], values[top + right], u), mix(values[bottom + left], values[bottom + right], u), fy * fy * (3 - 2 * fy))
}

export type Point = { x: number; y: number }

/** Draws on `canvas`, in the canvas's own text colour, which the stylesheet sets to the colour of the page. */
export function createMist(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  const values = lattice()
  let width = 0
  let height = 0
  let image: ImageData | undefined
  /** How clear the pointer or a gust has made each cell, from 0 to 1. */
  let cleared = new Float32Array(0)
  let page = [255, 255, 255]
  let bank = page

  let frame = 0
  let last = 0
  let age = Infinity
  let drift = 0
  /** How fast it drifts, from 0 to 1. At 0 it lies still. */
  let energy = 0
  let gustAge = Infinity
  let gustFrom: Point = { x: 0, y: 0 }
  let pointer: Point | undefined
  let visible = false

  /** Draws one frame. True while something still moves. */
  function draw(dt: number) {
    if (!context || !image) return false
    const { data, width: columns, height: rows } = image
    const cell = width / columns
    // Falls fastest at the start, so the mountains show through right away.
    const cover = (1 - clamp(age / OPENS)) ** 2
    const gust = gustAge < GUST ? gustAge / GUST : undefined
    const front = gust === undefined ? 0 : easeOut(gust) * width * 0.62
    const returns = Math.exp(-dt * 0.7)
    let clearing = false

    for (let row = 0; row < rows; row++) {
      const v = row / rows
      const y = row * cell
      const foot = smooth(0.3, 0.72, v)
      // A long fade into the page above. It is full just before the summits, so they stay hidden until it opens.
      const outer = smooth(0, 0.28, v) * Math.max(smooth(1, 0.76, v), smooth(1, 0.9, v) * 0.9)
      const edge = smooth(0, 0.45, v) * smooth(1, 0.7, v)
      for (let column = 0; column < columns; column++) {
        const i = row * columns + column
        const x = column * cell

        let clear = cleared[i] * returns
        if (pointer) {
          const distance = Math.hypot(x - pointer.x, (y - pointer.y) * 1.25)
          if (distance < REACH) clear = Math.min(1, clear + (1 - smooth(20, REACH, distance)) * dt * 9)
        }
        if (gust !== undefined) {
          const distance = Math.hypot(x - gustFrom.x, (y - gustFrom.y) * 1.6)
          clear = Math.max(clear, smooth(front + 40, front - 60, distance) * (1 - gust * 0.2))
        }
        if (clear > 0.02) clearing = true
        else clear = 0
        cleared[i] = clear

        const density =
          noise(values, x / 130 - drift * 1.3, y / 55 + drift * 0.12) * 0.62 +
          noise(values, x / 44 - drift * 2.2, y / 20 + 4) * 0.28 +
          noise(values, x / 18 - drift * 2.8, y / 9) * 0.1
        // Thinner behind the text in the middle, thicker at the feet of the mountains.
        const middle = smooth(0.1, 0.9, 1 - Math.abs(x / width - 0.5) * 2)
        const mist = smooth(0.44, 0.7, density + foot * 0.25 - 0.09 + cover * (0.75 + middle * 0.3)) * (1 - clear)
        const tone = 0.6 * smooth(0.45, 1, density + 0.25) * edge * (1 - middle * 0.75)

        const at = i * 4
        data[at] = mix(page[0], bank[0], tone)
        data[at + 1] = mix(page[1], bank[1], tone)
        data[at + 2] = mix(page[2], bank[2], tone)
        data[at + 3] = 245 * mist * outer
      }
    }
    context.putImageData(image, 0, 0)
    return age < OPENS || energy > 0 || gust !== undefined || clearing
  }

  function tick(now: number) {
    frame = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    age += dt
    gustAge += dt
    if (age > OPENS) energy = Math.max(0, energy - dt / SETTLES)
    drift += dt * energy * 0.8
    if (draw(dt)) wake()
  }

  function wake() {
    if (!visible || frame) return
    frame = requestAnimationFrame(tick)
  }

  /** Starts the frames again after a rest, so the rest does not count as time. */
  function start() {
    if (frame) return
    last = performance.now()
    wake()
  }

  return {
    /** Reads the size and the colours again and draws what it has. */
    measure() {
      const box = canvas.getBoundingClientRect()
      if (!context || !box.width || !box.height) return
      width = box.width
      height = box.height
      const cell = width < 760 ? CELL.small : CELL.large
      const columns = Math.ceil(width / cell)
      const rows = Math.ceil(height / cell)
      if (canvas.width !== columns || canvas.height !== rows || !image) {
        canvas.width = columns
        canvas.height = rows
        image = context.createImageData(columns, rows)
        cleared = new Float32Array(columns * rows)
      }
      page = getComputedStyle(canvas).color.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? page
      // Without a bluish bank here and there the mist would only be a hole in the mountains.
      const slate = [145, 170, 210]
      bank = page.map((channel, i) => mix(channel, slate[i], 0.25))
      draw(0)
    },
    /** Full of mist, waiting for the reader to arrive. */
    fill() {
      age = 0
      draw(0)
    },
    open() {
      age = 0
      energy = 1
      start()
    },
    /** Settled at once, for reduced motion. */
    rest() {
      cancelAnimationFrame(frame)
      frame = 0
      age = Infinity
      gustAge = Infinity
      energy = 0
      pointer = undefined
      cleared.fill(0)
      draw(0)
    },
    point(to: Point | undefined) {
      pointer = to
      if (to) energy = Math.max(energy, 0.55)
      start()
    },
    gust(from: Point) {
      gustFrom = from
      gustAge = 0
      energy = 1
      start()
    },
    /** No frames while it is off the screen. */
    show(on: boolean) {
      visible = on
      if (on) start()
      else {
        cancelAnimationFrame(frame)
        frame = 0
      }
    },
  }
}
