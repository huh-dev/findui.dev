import { Check } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Between, Face, Press } from './Face'
import s from './mantine.module.css'

const COLORS = ['#fa5252', '#e64980', '#be4bdb', '#7950f2', '#4c6ef5', '#228be6', '#15aabf', '#12b886', '#40c057', '#82c91e', '#fab005', '#fd7e14'] as const

export function Theme() {
  const [color, setColor] = useState<string>(COLORS[7])
  const [radius, setRadius] = useState(60)
  const style: CSSProperties & { '--color': string; '--value': string } = { '--color': color, '--value': `${radius}%` }
  return (
    <Face className={s.card} style={style}>
      <span className={s.label}>Color</span>
      <span className={s.colors}>
        {COLORS.map((name) => (
          <Press key={name} style={{ background: name }} onClick={() => setColor(name)}>
            {name === color && <Check size={14} strokeWidth={3} />}
          </Press>
        ))}
      </span>
      <Between>
        <span className={s.label}>Radius</span>
        <span className={s.soft}>{radius}%</span>
      </Between>
      <input type="range" tabIndex={-1} aria-label="Radius" value={radius} onChange={(event) => setRadius(event.currentTarget.valueAsNumber)} />
    </Face>
  )
}
