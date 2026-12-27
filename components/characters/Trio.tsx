'use client'

import { useRef } from 'react'
import { characterFor } from '@/lib/characters'
import { CharacterSvg } from './CharacterSvg'
import s from './trio.module.css'
import { useGaze } from './use-gaze'

/** A component file, a laptop and a palette. The names decide the drawings. */
const TRIO = [characterFor('code', 'Hugo'), characterFor('developer', 'Theo'), characterFor('design', 'Walt')]

/** Three stickers side by side that look at the pointer. Only decoration. */
export function Trio() {
  const row = useRef<HTMLDivElement>(null)
  useGaze(row)
  return (
    <div ref={row} className={s.trio} aria-hidden="true">
      {TRIO.map((character) => (
        <span key={character.name}>
          <CharacterSvg character={character} />
        </span>
      ))}
    </div>
  )
}
