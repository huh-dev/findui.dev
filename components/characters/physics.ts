import { Bodies, Body, Composite, Constraint, Engine, Sleeping, Vertices, type Body as MatterBody, type IChamferableBodyDefinition } from 'matter-js'
import { EASE_OUT_CSS } from '@/lib/ease'
import { convexHull, type Point } from './outline'
import { snowHeight, snowScale } from './snow-shape'

const STEP = 1000 / 60
const WALL = 200
/** Steps between two characters leaving the button. */
const POUR_GAP = 1.15
/** Steps a poured character passes through everything. */
const LOOSE = 25
const TOUCHES_ALL = 0xffffffff
const SOLID = { isStatic: true, friction: 0.9, restitution: 0.1 }

type Item = {
  body: MatterBody
  element: HTMLElement
  /** The body turns around its centre of mass, which is not the middle of the picture. */
  centre: Point
  /** Steps left before it touches anything. Characters leave the button on top of each other. */
  loose?: number
}

type Entry = { id: string; element: HTMLElement; outline: readonly Point[]; pixels: number }

/** The outlines are already convex, so Matter does not have to split them. */
function solidFrom(outline: readonly Point[], options: IChamferableBodyDefinition) {
  const vertices = outline.map(({ x, y }) => ({ x, y }))
  Vertices.clockwiseSort(vertices)
  return Body.create({ ...options, position: Vertices.centre(vertices), vertices })
}

const random = (from: number, to: number) => from + Math.random() * (to - from)

export type World = ReturnType<typeof createWorld>

/** The pile of characters. It draws straight to the elements, so React does not render on every frame. */
export function createWorld(stage: HTMLElement, { still }: { still: boolean }) {
  const engine = Engine.create({ enableSleeping: true, positionIterations: 10 })
  const items = new Map<string, Item>()
  let size = { width: stage.clientWidth, height: stage.clientHeight }
  let solids: MatterBody[] = []
  let grip: Constraint | undefined
  let frame = 0
  let last = 0
  let spare = 0
  let pour: { queue: Entry[]; from: () => DOMRect; wait: number; count: number; done: () => void } | undefined

  function buildSolids() {
    if (solids.length) Composite.remove(engine.world, solids)
    const { width, height } = size
    const scale = snowScale(width)
    const mound = (mirror: boolean) => {
      const points = [0, 50, 90, 120, 150, 190].map((x) => ({ x: x * scale, y: height - snowHeight(x * scale, scale) }))
      const shape = [...points, { x: 190 * scale, y: height + 40 }, { x: 0, y: height + 40 }].map((p) => ({ x: mirror ? width - p.x : p.x, y: p.y }))
      const hull = convexHull(shape)
      return solidFrom(hull, SOLID)
    }
    solids = [
      Bodies.rectangle(width / 2, height + WALL / 2, width + WALL * 4, WALL, SOLID),
      Bodies.rectangle(-WALL / 2, height / 2 - 2000, WALL, height + 5000, SOLID),
      Bodies.rectangle(width + WALL / 2, height / 2 - 2000, WALL, height + 5000, SOLID),
      mound(false),
      mound(true),
    ]
    Composite.add(engine.world, solids)
  }

  function draw() {
    for (const { body, element, centre } of items.values()) {
      element.style.transform = `translate3d(${body.position.x.toFixed(1)}px,${body.position.y.toFixed(1)}px,0) rotate(${body.angle.toFixed(3)}rad) translate(${-centre.x}px,${-centre.y}px)`
      element.dataset.angle = body.angle.toFixed(2)
    }
  }

  /** The sideways speed that brings a throw down at `x`. Air slows it a little, so it starts faster. */
  function aim(from: Point, x: number, up: number) {
    const pull = engine.gravity.y * engine.gravity.scale * STEP * STEP
    const drop = Math.max(1, size.height - 90 - from.y)
    const steps = (up + Math.sqrt(up * up + 2 * pull * drop)) / pull
    return ((x - from.x) / steps) * (1 + steps * 0.004)
  }

  /** Spreads characters evenly over the width, however many there are. */
  const spread = (index: number) => size.width * (((index * 0.382) % 1) * 0.9 + 0.05)

  function pourStep() {
    if (!pour) return
    pour.wait -= 1
    while (pour.wait <= 0) {
      const entry = pour.queue.shift()
      if (!entry) {
        const { done } = pour
        pour = undefined
        done()
        return
      }
      pour.wait += POUR_GAP
      const button = pour.from()
      const box = stage.getBoundingClientRect()
      const from = { x: button.left - box.left + button.width / 2 + random(-40, 40), y: button.top - box.top + button.height / 2 }
      const up = random(2, size.width < 700 ? 4.5 : 6.5)
      const item = add(entry)
      item.loose = LOOSE
      item.body.collisionFilter.mask = 0
      Body.setPosition(item.body, from)
      Body.setAngle(item.body, random(-0.5, 0.5))
      Body.setVelocity(item.body, { x: aim(from, spread(pour.count++), up), y: -up })
      Body.setAngularVelocity(item.body, random(-0.12, 0.12))
      // `scale` and not `transform`, because the character's own motion uses that.
      entry.element.firstElementChild?.animate({ scale: [0.25, 1] }, { duration: 320, easing: EASE_OUT_CSS })
    }
  }

  function step() {
    pourStep()
    Engine.update(engine, STEP)
    const { width, height } = size
    for (const item of items.values()) {
      const { body } = item
      if (item.loose !== undefined && --item.loose <= 0) {
        item.loose = undefined
        body.collisionFilter.mask = TOUCHES_ALL
      }
      const lost = body.position.y > height + WALL || body.position.x < -WALL || body.position.x > width + WALL
      if (lost) {
        Body.setPosition(body, { x: random(width * 0.1, width * 0.9), y: -80 })
        Body.setVelocity(body, { x: 0, y: 0 })
      }
    }
  }

  const resting = () => !grip && !pour && [...items.values()].every(({ body }) => body.isSleeping)

  function tick(now: number) {
    // A hidden tab stops the clock, so never catch up on more than a few steps.
    spare += Math.min(now - (last || now), 50)
    last = now
    for (; spare >= STEP; spare -= STEP) step()
    draw()
    frame = resting() ? 0 : requestAnimationFrame(tick)
  }

  function wake() {
    if (frame) return
    last = 0
    frame = requestAnimationFrame(tick)
  }

  /** With reduced motion the pile is simply there. */
  function settle() {
    for (let i = 0; i < 900 && !resting(); i++) step()
    draw()
  }

  const start = () => (still ? settle() : wake())

  function add({ id, element, outline, pixels }: Entry) {
    const shape = outline.map((p) => ({ x: p.x * pixels, y: p.y * pixels }))
    const body = solidFrom(shape, { friction: 0.5, frictionAir: 0.008, restitution: 0.22, density: 0.001 })
    const item: Item = { body, element, centre: { x: body.position.x + pixels / 2, y: body.position.y + pixels / 2 } }
    items.set(id, item)
    Composite.add(engine.world, body)
    return item
  }

  const wakeAll = () => items.forEach(({ body }) => Sleeping.set(body, false))

  buildSolids()

  return {
    /** The pile as it ends up, without the way there. For reduced motion. */
    fill(entries: readonly Entry[]) {
      const row = Math.max(4, Math.floor(size.width / 100))
      entries.forEach((entry, i) => {
        const { body } = add(entry)
        Body.setPosition(body, { x: spread(i), y: size.height * 0.72 - Math.floor(i / row) * 90 })
        Body.setAngle(body, random(-0.6, 0.6))
      })
      settle()
    },
    /** The characters come out of `from` one after the other. Resolves when the last one is out, or when the pile is taken away. */
    pour: (entries: readonly Entry[], from: () => DOMRect) =>
      new Promise<void>((done) => {
        pour = { queue: [...entries], from, wait: 0, count: 0, done }
        start()
      }),
    /** One more character, thrown from a point on the page. */
    throwIn(entry: Entry, from: Point) {
      const { body } = add(entry)
      Body.setPosition(body, from)
      Body.setVelocity(body, { x: random(-6, 6), y: still ? 0 : -9 })
      Body.setAngularVelocity(body, random(-0.12, 0.12))
      draw()
      start()
    },
    remove(id: string) {
      const item = items.get(id)
      if (!item) return
      Composite.remove(engine.world, item.body)
      items.delete(id)
      wakeAll()
    },
    toss(id: string) {
      const body = items.get(id)?.body
      if (!body) return
      Sleeping.set(body, false)
      Body.setVelocity(body, { x: random(-5, 5), y: still ? -5 : -random(13, 17) })
      Body.setAngularVelocity(body, random(-0.15, 0.15))
      start()
    },
    grab(id: string, at: Point) {
      const body = items.get(id)?.body
      if (!body) return
      wakeAll()
      const dx = at.x - body.position.x
      const dy = at.y - body.position.y
      grip = Constraint.create({ pointA: at, bodyB: body, pointB: { x: dx, y: dy }, length: 0, stiffness: 0.12, damping: 0.08 })
      Composite.add(engine.world, grip)
      wake()
    },
    drag(at: Point) {
      if (grip) grip.pointA = { x: Math.min(size.width, Math.max(0, at.x)), y: Math.min(size.height, Math.max(0, at.y)) }
    },
    release() {
      if (grip) Composite.remove(engine.world, grip)
      grip = undefined
    },
    resize() {
      const next = { width: stage.clientWidth, height: stage.clientHeight }
      if (next.width === size.width && next.height === size.height) return
      const shift = next.height - size.height
      size = next
      buildSolids()
      for (const { body } of items.values()) {
        Sleeping.set(body, false)
        Body.setPosition(body, { x: Math.min(next.width - 40, body.position.x), y: body.position.y + shift })
      }
      start()
    },
    destroy() {
      cancelAnimationFrame(frame)
      pour?.done()
      Engine.clear(engine)
    },
  }
}
