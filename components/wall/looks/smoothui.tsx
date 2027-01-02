import { useState } from 'react'
import { Face, Press } from './Face'
import s from './smoothui.module.css'

const PRICES = { Monthly: '$15', Annually: '$12' } as const

export function Pricing() {
  const [plan, setPlan] = useState<keyof typeof PRICES>('Annually')
  return (
    <Face className={s.card}>
      <span className={s.plans} data-second={plan === 'Annually' || undefined}>
        {(Object.keys(PRICES) as (keyof typeof PRICES)[]).map((name) => (
          <Press key={name} data-on={name === plan || undefined} onClick={() => setPlan(name)}>
            {name}
          </Press>
        ))}
      </span>
      <span>
        <b>{PRICES[plan]}</b> a month
      </span>
    </Face>
  )
}
