import { Face } from './Face'
import s from './evilcharts.module.css'

const DESKTOP = [22, 50, 30, 46, 34, 62, 48, 56, 40]
const MOBILE = [44, 82, 58, 68, 52, 78, 62, 92, 66]

const points = (values: readonly number[]) => values.map((value, i) => [8 + (i * 244) / (values.length - 1), 96 - value] as const)

function Series({ values, color, fill }: { values: readonly number[]; color: string; fill: string }) {
  const line = points(values).join(' ')
  return (
    <g stroke={color}>
      <path d={`M8 96L${line}L252 96z`} fill={`url(#${fill})`} stroke="none" />
      <polyline points={line} fill="none" strokeWidth="1.5" strokeDasharray="3 3" />
      {points(values).map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.5" fill={color} stroke="none" />
      ))}
    </g>
  )
}

const Legend = ({ names }: { names: readonly [string, string] }) => (
  <span className={s.legend}>
    {names.map((name) => (
      <span key={name}>
        <i />
        {name}
      </span>
    ))}
  </span>
)

const GRADIENTS = [
  { id: 'wall-evil-mobile', color: 'var(--red)' },
  { id: 'wall-evil-desktop', color: 'var(--green)' },
] as const

export const Visitors = () => (
  <Face className={s.card}>
    <span className={s.top}>
      Visitors
      <Legend names={['Desktop', 'Mobile']} />
    </span>
    <svg viewBox="0 0 260 98">
      <defs>
        {GRADIENTS.map(({ id, color }) => (
          <linearGradient key={id} id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor={color} stopOpacity="0.28" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      <Series values={MOBILE} color="var(--red)" fill={GRADIENTS[0].id} />
      <Series values={DESKTOP} color="var(--green)" fill={GRADIENTS[1].id} />
    </svg>
  </Face>
)

const SKILLS = ['Speed', 'Price', 'Support', 'Design', 'Docs', 'Size'] as const

const around = (i: number, distance: number) => {
  const angle = (i * Math.PI) / 3
  return [(110 + Math.sin(angle) * distance).toFixed(1), (80 - Math.cos(angle) * distance).toFixed(1)] as const
}
const shape = (distances: readonly number[]) => distances.map((distance, i) => around(i, distance)).join(' ')

export const Radar = () => (
  <Face className={s.card}>
    <svg viewBox="0 0 220 160">
      <g className={s.web}>
        {[20, 40, 60].map((size) => (
          <polygon key={size} points={shape(SKILLS.map(() => size))} />
        ))}
      </g>
      <polygon points={shape([50, 56, 34, 52, 38, 30])} className={s.before} />
      <polygon points={shape([34, 40, 54, 36, 55, 48])} className={s.after} />
      {SKILLS.map((name, i) => {
        const [x, y] = around(i, 69)
        return (
          <text key={name} x={x} y={Number(y) + 4} textAnchor={i % 3 === 0 ? 'middle' : i < 3 ? 'start' : 'end'}>
            {name}
          </text>
        )
      })}
    </svg>
  </Face>
)
