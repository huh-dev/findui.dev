import { Bodies, Body, Composite, Constraint, Engine, Query, Sleeping, Vertices, type Body as MatterBody, type IChamferableBodyDefinition, type Pair } from 'matter-js'
import { EASE_OUT_CSS } from '@/lib/ease'
import { convexHull, type Point } from './outline'
import { snowHeight, snowScale } from './snow-shape'

const STEP = 1000 / 60
const WALL = 200
/** Steps between two characters leaving the button. */
const POUR_GAP = 1.15
/** Steps a poured character passes through the others at least, and at most. In between it waits until it overlaps none of them. */
const LOOSE = { least: 25, most: 60 }
/** How hard overlapping characters in the air push each other, in pixels per step. */
const PUSH = 0.6
const GROUND = 0b001
const PILE = 0b010
const FLYING = 0b100
/** Flying characters pass through each other. They leave the button on top of each other, and would be pushed apart with a jolt. */
const IN_AIR = { category: FLYING, mask: GROUND | PILE, group: 0 }
const IN_PILE = { category: PILE, mask: GROUND | PILE | FLYING, group: 0 }
const SOLID = { isStatic: true, friction: 0.9, restitution: 0.1, collisionFilter: { category: GROUND } }
/** Air brakes a character. One that leans on others and hardly moves is braked more, so it comes to rest instead of wobbling. */
const AIR = 0.008
const AIR_AT_REST = 0.09
const SLOW = 1.4
/** In a pile the bodies keep correcting each other by less than a pixel, back and forth. A slow character is drawn following its body softly, which hides that. */
const FOLLOW = { slowest: 0.16, exactFrom: 4 }
/** Below this many pixels it has caught up. */
const CAUGHT_UP = 0.15
/** Steps without moving before a character sleeps. */
const SLEEPY = 20

type Pose = { x: number; y: number; angle: number }

type Item = {
  body: MatterBody
  element: HTMLElement
  /** The body turns around its centre of mass, which is not the middle of the picture. */
  centre: Point
  /** Where it is drawn after the last step, and after the one before. The screen can be faster than the steps, so it is drawn on its way between them. */
  now: Pose
  before: Pose
  /** Steps since it left the button, until it is part of the pile. */
  flying?: number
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

  /** `part` is how far the screen is between the last two steps, from 0 to 1. */
  function draw(part = 1) {
    for (const { element, centre, before, now } of items.values()) {
      const x = before.x + (now.x - before.x) * part
      const y = before.y + (now.y - before.y) * part
      const angle = before.angle + (now.angle - before.angle) * part
      element.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${angle.toFixed(4)}rad) translate(${-centre.x}px,${-centre.y}px)`
      element.dataset.angle = angle.toFixed(2)
    }
  }

  /** Puts it somewhere at once, without drawing the way there. */
  function place(item: Item, at: Point, angle = item.body.angle) {
    Body.setPosition(item.body, at)
    Body.setAngle(item.body, angle)
    item.now = item.before = { x: at.x, y: at.y, angle }
  }

  function follow(item: Item) {
    const { body, now } = item
    const by = grip?.bodyB === body ? 1 : Math.min(1, Math.max(FOLLOW.slowest, body.speed / FOLLOW.exactFrom))
    item.before = now
    item.now = { x: now.x + (body.position.x - now.x) * by, y: now.y + (body.position.y - now.y) * by, angle: now.angle + (body.angle - now.angle) * by }
  }

  const caughtUp = ({ body, now, centre }: Item) => Math.hypot(body.position.x - now.x, body.position.y - now.y, (body.angle - now.angle) * centre.x) < CAUGHT_UP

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
      item.flying = 0
      item.body.collisionFilter = IN_AIR
      place(item, from, random(-0.5, 0.5))
      Body.setVelocity(item.body, { x: aim(from, spread(pour.count++), up), y: -up })
      Body.setAngularVelocity(item.body, random(-0.12, 0.12))
      // `scale` and not `transform`, because the character's own motion uses that.
      entry.element.firstElementChild?.animate({ scale: [0.25, 1] }, { duration: 320, easing: EASE_OUT_CSS })
    }
  }

  /** Moves flying characters that overlap gently apart, sideways and down, so they are beside each other before they land. */
  function spreadOut() {
    const flying = [...items.values()].filter((item) => item.flying !== undefined)
    flying.forEach((a, i) => {
      for (const b of flying.slice(i + 1)) {
        const dx = b.body.position.x - a.body.position.x
        const dy = b.body.position.y - a.body.position.y
        const distance = Math.hypot(dx, dy) || 1
        const overlap = 1 - distance / (a.centre.x + b.centre.x)
        if (overlap <= 0) continue
        const push = (overlap * PUSH) / distance / 2
        // Never up, where the text is.
        Body.setVelocity(a.body, { x: a.body.velocity.x - dx * push, y: a.body.velocity.y + Math.max(0, -dy * push) })
        Body.setVelocity(b.body, { x: b.body.velocity.x + dx * push, y: b.body.velocity.y + Math.max(0, dy * push) })
      }
    })
  }

  function step() {
    pourStep()
    spreadOut()
    Engine.update(engine, STEP)
    const leaning = new Set<number>()
    for (const { isActive, bodyA, bodyB } of engine.pairs.list as Pair[]) if (isActive) leaning.add(bodyA.id).add(bodyB.id)
    const bodies = [...items.values()].map(({ body }) => body)
    const { width, height } = size
    for (const item of items.values()) {
      const { body } = item
      body.frictionAir = !grip && leaning.has(body.id) && body.speed < SLOW ? AIR_AT_REST : AIR
      if (item.flying !== undefined && ++item.flying >= LOOSE.least) {
        // The query finds the character itself as well.
        if (item.flying >= LOOSE.most || Query.collides(body, bodies).length <= 1) {
          item.flying = undefined
          body.collisionFilter = IN_PILE
        }
      }
      const lost = body.position.y > height + WALL || body.position.x < -WALL || body.position.x > width + WALL
      if (lost) {
        place(item, { x: random(width * 0.1, width * 0.9), y: -80 })
        Body.setVelocity(body, { x: 0, y: 0 })
      }
      follow(item)
    }
  }

  const resting = () => !grip && !pour && [...items.values()].every((item) => item.body.isSleeping && caughtUp(item))

  function tick(now: number) {
    // A hidden tab stops the clock, so never catch up on more than a few steps.
    spare += Math.min(now - (last || now), 50)
    last = now
    for (; spare >= STEP; spare -= STEP) step()
    const rests = resting()
    draw(rests ? 1 : spare / STEP)
    frame = rests ? 0 : requestAnimationFrame(tick)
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
    const body = solidFrom(shape, { friction: 0.5, frictionAir: AIR, restitution: 0.12, density: 0.001, sleepThreshold: SLEEPY, collisionFilter: IN_PILE })
    const start: Pose = { x: body.position.x, y: body.position.y, angle: body.angle }
    const item: Item = {
      body,
      element,
      centre: { x: body.position.x + pixels / 2, y: body.position.y + pixels / 2 },
      now: start,
      before: start,
    }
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
        place(add(entry), { x: spread(i), y: size.height * 0.72 - Math.floor(i / row) * 90 }, random(-0.6, 0.6))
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
      const item = add(entry)
      const { body } = item
      place(item, from)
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
      for (const item of items.values()) {
        const { body } = item
        Sleeping.set(body, false)
        place(item, { x: Math.min(next.width - 40, body.position.x), y: body.position.y + shift })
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
