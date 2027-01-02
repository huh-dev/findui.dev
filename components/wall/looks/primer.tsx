import { Check } from 'lucide-react'
import { useState } from 'react'
import { Face, Press } from './Face'
import s from './primer.module.css'

const LABELS = [
  { name: 'bug', color: '#d1242f' },
  { name: 'good first issue', color: '#8250df' },
  { name: 'design', color: '#e0a000' },
  { name: 'docs', color: '#1a7f37' },
] as const

export function Labels() {
  const [chosen, setChosen] = useState<readonly string[]>(['bug', 'docs'])
  return (
    <Face className={s.panel}>
      <span className={s.title}>Select labels</span>
      {LABELS.map(({ name, color }) => {
        const on = chosen.includes(name)
        return (
          <Press key={name} data-on={on || undefined} onClick={() => setChosen(on ? chosen.filter((other) => other !== name) : [...chosen, name])}>
            <i>{on && <Check size={12} strokeWidth={3.5} />}</i>
            <b style={{ background: color }} />
            {name}
          </Press>
        )
      })}
    </Face>
  )
}
