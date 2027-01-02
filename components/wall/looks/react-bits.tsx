import { useState } from 'react'
import { Face, Press } from './Face'
import s from './react-bits.module.css'

const SIZES = [
  { name: 'Width', share: 46, value: '300px' },
  { name: 'Gap', share: 27, value: '16px' },
] as const

export function Controls() {
  const [on, setOn] = useState(true)
  return (
    <Face className={s.panel}>
      {SIZES.map(({ name, share, value }) => (
        <span key={name} className={s.row}>
          <i style={{ width: `${share}%` }} />
          {name}
          <span>{value}</span>
        </span>
      ))}
      <Press className={s.row} data-on={on || undefined} onClick={() => setOn(!on)}>
        Autoplay
        <span className={s.switch} />
      </Press>
    </Face>
  )
}
