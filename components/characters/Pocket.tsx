import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { LibraryId } from '@/lib/libraries'
import s from './copy-button.module.css'

/** Picked because they are easy to tell apart. */
const POCKET = ['shadcn', 'heroui', 'daisy', 'magic', 'base'] as const satisfies readonly LibraryId[]

/** Where a logo stands, counted from the middle, and how far out that is. */
const place = (i: number) => {
  const from = i - (POCKET.length - 1) / 2
  const style: CSSProperties & { '--from': number; '--out': number } = { '--from': from, '--out': Math.abs(from) }
  return style
}

/** Library logos that look out from behind the top edge of what they are in. They need 36px of air above it. */
export function Pocket() {
  return POCKET.map((id, i) => (
    <Image key={id} src={`/libraries/marks/${id}.webp`} alt="" width={38} height={38} loading="eager" draggable={false} data-mark={id} className={s.mark} style={place(i)} />
  ))
}
