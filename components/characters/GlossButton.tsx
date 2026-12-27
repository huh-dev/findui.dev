import type { ComponentProps, PointerEvent } from 'react'
import { cn } from '@/lib/utils'
import s from './copy-button.module.css'
import { Pocket } from './Pocket'

/** The shine follows the mouse. The stylesheet decides whether it moves. */
const follow = ({ currentTarget, clientX, pointerType }: PointerEvent<HTMLButtonElement>) => {
  if (pointerType !== 'mouse') return
  const { left, width } = currentTarget.getBoundingClientRect()
  currentTarget.style.setProperty('--pointer', `${Math.min(92, Math.max(8, ((clientX - left) / width) * 100))}%`)
}

type Props = ComponentProps<'button'> & {
  small?: boolean
  /** Shows library logos behind the top edge. */
  pocket?: boolean
}

/** The blue pill with the logo's gloss. */
export function GlossButton({ small, pocket, className, children, ...rest }: Props) {
  return (
    <button type="button" className={cn(s.button, small && s.small, className)} onPointerMove={follow} {...rest}>
      {pocket && <Pocket />}
      <span className={s.face}>{children}</span>
    </button>
  )
}
