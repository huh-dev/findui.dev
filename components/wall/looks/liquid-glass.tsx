import { CloudSun, Navigation } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Between, Face, Press } from './Face'
import s from './liquid-glass.module.css'

export const Weather = () => (
  <Face className={cn(s.glass, s.weather)}>
    <Between>
      <span className={s.place}>
        Aarhus
        <Navigation size={11} fill="currentColor" />
      </span>
      <CloudSun size={22} />
    </Between>
    <Between className={s.now}>
      <span className={s.degrees}>16°</span>
      <span>
        Partly cloudy
        <br />
        H:19° L:12°
      </span>
    </Between>
  </Face>
)

const DISTANCES = { Day: '7.4', Week: '52.1', Month: '214' } as const

export function Distance() {
  const [period, setPeriod] = useState<keyof typeof DISTANCES>('Week')
  return (
    <Face className={cn(s.glass, s.distance)}>
      <span className={s.length}>
        {DISTANCES[period]} <small>km</small>
      </span>
      <span>Distance this {period.toLowerCase()}</span>
      <span className={s.periods}>
        {(Object.keys(DISTANCES) as (keyof typeof DISTANCES)[]).map((name) => (
          <Press key={name} data-on={name === period || undefined} onClick={() => setPeriod(name)}>
            {name}
          </Press>
        ))}
      </span>
    </Face>
  )
}
