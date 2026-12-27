import { PAGE_CSS } from '@/lib/characters/motion'

/** React puts this in the head once, however many characters ask for it. */
export function CharacterStyles() {
  return (
    <style href="characters" precedence="default">
      {PAGE_CSS}
    </style>
  )
}
