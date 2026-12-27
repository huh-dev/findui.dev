import { useId, type CSSProperties } from 'react'
import s from './logo.module.css'

/** Eye centres. Both eyes are the same size. */
const EYES = [
  { x: 14.5, y: 16.4 },
  { x: 27, y: 20.4 },
] as const

/** How far a pupil can move inside its eye. */
const PUPIL: CSSProperties & { '--reach': number } = { '--reach': 1.9 }

/** The findui logo: a glossy blue cursor with eyes that follow the pointer. app/icon.svg is the same drawing. */
export function Logo({ size = 28 }: { size?: number }) {
  const id = useId()
  const body = `${id}body`
  const gloss = `${id}gloss`
  const ball = `${id}ball`
  return (
    <svg className={s.logo} viewBox="0 0 44 44" width={size} height={size} fill="none" aria-hidden="true" data-gaze>
      <defs>
        <linearGradient id={body} x1="8" y1="2" x2="27" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6FB0FF" />
          <stop offset="0.42" stopColor="#2F7DF6" />
          <stop offset="1" stopColor="#1450C4" />
        </linearGradient>
        <linearGradient id={gloss} x1="6" y1="6" x2="20" y2="11" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id={ball} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#fff" />
          <stop offset="1" stopColor="#CFE0FF" />
        </linearGradient>
      </defs>
      <path d="M8 7l29 13-12.5 5L18.5 38z" fill={`url(#${body})`} stroke={`url(#${body})`} strokeWidth="9" strokeLinejoin="round" />
      <path d="M7 11L5.9 7.7A2.2 2.2 0 0 1 8.9 5L19 9.5" stroke={`url(#${gloss})`} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      {EYES.map(({ x, y }) => (
        <g key={x} className={s.eye} style={{ transformOrigin: `${x}px ${y}px` }}>
          <circle cx={x} cy={y} r="5.9" fill={`url(#${ball})`} />
          <g className={s.pupil} style={PUPIL}>
            <circle cx={x} cy={y} r="3.5" fill="#17151A" />
            <circle cx={x + 1.2} cy={y - 1.3} r="1.15" fill="#fff" />
          </g>
        </g>
      ))}
    </svg>
  )
}
