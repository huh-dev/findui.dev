'use client'

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type PointerEvent, type KeyboardEvent, type Ref, type RefObject } from 'react'
import { characterFor, KINDS, type Character } from '@/lib/characters'
import { NAMES } from '@/lib/characters/names'
import { reducedMotionQuery } from '@/lib/reduced-motion'
import { CharacterSvg } from './CharacterSvg'
import s from './home.module.css'
import { outlineOf, type Point } from './outline'
import type { World } from './physics'

type Piece = { id: string; character: Character; pixels: number }
export type FieldHandle = { throwIn: (character: Character, from: DOMRect) => void }

/** A pile this big still runs smoothly on a phone. */
const MAX_PIECES = 60

const FEWEST_PIECES = 10
/** Share of its own square a character takes up once the pile has settled. */
const PACKED = 0.63

/** How long the last character needs to fall clear of the button. */
const CLEAR_MS = 700

const pieceSize = (compact: boolean) => (compact ? 52 : 88)

/** How many characters fit below the page's text without covering it. */
function roomFor(stage: HTMLElement, text: HTMLElement | null, size: number) {
  const free = stage.getBoundingClientRect().bottom - (text?.getBoundingClientRect().bottom ?? 0) - size
  return Math.max(FEWEST_PIECES, Math.floor((free * stage.clientWidth) / (size * size * PACKED)))
}

function startPieces(compact: boolean): Piece[] {
  return Array.from({ length: compact ? 46 : 36 }, (_, i) => {
    const kind = KINDS[i % KINDS.length] ?? KINDS[0]
    const size = 0.9 + ((i * 7) % 5) * 0.08
    return { id: `start-${i}`, character: characterFor(kind, NAMES[(i * 7 + 2) % NAMES.length] ?? 'Ada'), pixels: Math.round(size * pieceSize(compact)) }
  })
}

type FieldProps = {
  compact: boolean
  text: RefObject<HTMLElement | null>
  /** The characters come out of this. */
  source: RefObject<HTMLElement | null>
  /** Called when the characters are ready. They come when it calls `pour`. */
  onReady: (pour: () => Promise<void>) => void
  ref: Ref<FieldHandle>
}

export function Field({ compact, text, source, onReady, ref }: FieldProps) {
  const stage = useRef<HTMLDivElement>(null)
  const world = useRef<World | null>(null)
  const thrown = useRef(new Map<string, Point>())
  const press = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null)
  const [start] = useState(() => startPieces(compact))
  const [pieces, setPieces] = useState(start)
  const [active, setActive] = useState(start[0]?.id)

  const elementOf = (id: string) => stage.current?.querySelector<HTMLElement>(`[data-piece="${id}"]`)

  useEffect(() => {
    const node = stage.current
    if (!node) return
    let gone = false
    let resize = 0
    const observer = new ResizeObserver(() => {
      window.clearTimeout(resize)
      resize = window.setTimeout(() => world.current?.resize(), 150)
    })
    // The physics library only loads in the browser, after the page is readable.
    void Promise.all([import('./physics'), Promise.all(start.map((piece) => outlineOf(piece.character)))]).then(([{ createWorld }, outlines]) => {
      if (gone) return
      const still = reducedMotionQuery().matches
      const created = createWorld(node, { still })
      world.current = created
      const fitting = start.slice(0, roomFor(node, text.current, pieceSize(compact)))
      setPieces(fitting)
      const entries = fitting.flatMap(({ id, pixels }, i) => {
        const element = elementOf(id)
        const outline = outlines[i]
        return element && outline ? [{ id, element, outline, pixels }] : []
      })
      observer.observe(node)
      // Until then the characters let clicks through to the button they come out of.
      const ready = () => {
        node.dataset.ready = ''
      }
      if (still) {
        created.fill(entries)
        ready()
        return
      }
      onReady(async () => {
        if (gone) return
        await created.pour(entries, () => (source.current ?? node).getBoundingClientRect())
        window.setTimeout(ready, CLEAR_MS)
      })
    })
    return () => {
      gone = true
      window.clearTimeout(resize)
      observer.disconnect()
      world.current?.destroy()
      world.current = null
    }
  }, [start, compact, text, source, onReady])

  // A thrown character gets its body once its element is on the page.
  useEffect(() => {
    for (const { id, character, pixels } of pieces) {
      const from = thrown.current.get(id)
      if (!from) continue
      thrown.current.delete(id)
      void outlineOf(character).then((outline) => {
        const element = elementOf(id)
        if (element) world.current?.throwIn({ id, element, outline, pixels }, from)
      })
    }
  }, [pieces])

  const throwIn = useCallback(
    (character: Character, from: DOMRect) => {
      const box = stage.current?.getBoundingClientRect()
      if (!box || !world.current) return
      const id = `thrown-${crypto.randomUUID()}`
      thrown.current.set(id, { x: from.left + from.width / 2 - box.left, y: from.top + from.height / 2 - box.top })
      const next = [...pieces, { id, character, pixels: Math.round(from.width) }]
      const extra = next.length > MAX_PIECES ? next.shift() : undefined
      if (extra) {
        world.current.remove(extra.id)
        if (extra.id === active) setActive(next[0]?.id)
      }
      setPieces(next)
    },
    [active, pieces],
  )
  useImperativeHandle(ref, () => ({ throwIn }), [throwIn])

  const pointIn = (event: PointerEvent) => {
    const box = stage.current?.getBoundingClientRect()
    return { x: event.clientX - (box?.left ?? 0), y: event.clientY - (box?.top ?? 0) }
  }
  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    press.current = { id, x: event.clientX, y: event.clientY, moved: false }
    world.current?.grab(id, pointIn(event))
  }
  const onPointerMove = (event: PointerEvent) => {
    const now = press.current
    if (!now) return
    now.moved ||= Math.hypot(event.clientX - now.x, event.clientY - now.y) > 6
    world.current?.drag(pointIn(event))
  }
  const onPointerEnd = () => {
    const now = press.current
    press.current = null
    world.current?.release()
    if (now && !now.moved) world.current?.toss(now.id)
  }
  // One tab stop for the pile. Arrow keys move inside it.
  const onKeyDown = (event: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!by) return
    event.preventDefault()
    const at = pieces.findIndex((piece) => piece.id === active)
    const next = pieces[(at + by + pieces.length) % pieces.length]
    if (!next) return
    setActive(next.id)
    elementOf(next.id)?.focus()
  }

  return (
    <div ref={stage} className={s.field} role="group" aria-label="Characters you can drag and toss" onKeyDown={onKeyDown}>
      {pieces.map(({ id, character, pixels }) => (
        <button
          key={id}
          type="button"
          data-piece={id}
          className={s.piece}
          style={{ width: pixels, height: pixels }}
          tabIndex={id === active ? 0 : -1}
          aria-label={`Toss ${character.name}`}
          onFocus={() => setActive(id)}
          onPointerDown={(event) => onPointerDown(event, id)}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          // Pointer presses are handled above, so this is only for the keyboard and assistive tech.
          onClick={(event) => event.detail === 0 && world.current?.toss(id)}
        >
          <CharacterSvg character={character} />
        </button>
      ))}
    </div>
  )
}
