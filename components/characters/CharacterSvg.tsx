import type { CSSProperties } from 'react'
import { VIEW_BOX, type Character } from '@/lib/characters'
import { CharacterStyles } from './CharacterStyles'

/** Characters start at different times, picked from the name so the server and the browser agree. */
const delayFor = (name: string) => `${-((Array.from(name).reduce((sum, c) => sum + (c.codePointAt(0) ?? 0), 0) * 37) % 60) / 10}s`

export function CharacterSvg({ character, label }: { character: Character; label?: string }) {
  const style: CSSProperties & { '--delay': string } = { '--delay': delayFor(character.name) }
  return (
    <>
      <CharacterStyles />
      <svg
        className={`ch ${character.className}`}
        viewBox={VIEW_BOX}
        style={style}
        data-gaze
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        // Drawn by lib/characters. The name only picks shapes and is never part of the markup.
        dangerouslySetInnerHTML={{ __html: character.svg }}
      />
    </>
  )
}
