import { Between, Face } from './Face'
import s from './carbon.module.css'

const USED = [
  { name: 'Photos', share: 38, color: '#8a3ffc' },
  { name: 'Mail', share: 22, color: '#33b1ff' },
  { name: 'Docs', share: 14, color: '#08bdba' },
] as const

export const Storage = () => (
  <Face className={s.tile}>
    <Between>
      <span className={s.name}>Storage</span>
      74 of 100 GB
    </Between>
    <span className={s.meter}>
      {USED.map(({ name, share, color }) => (
        <i key={name} style={{ width: `${share}%`, background: color }} />
      ))}
    </span>
    <span className={s.legend}>
      {USED.map(({ name, color }) => (
        <span key={name}>
          <i style={{ background: color }} />
          {name}
        </span>
      ))}
    </span>
  </Face>
)
