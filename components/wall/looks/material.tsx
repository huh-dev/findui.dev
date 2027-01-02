import { Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Between, Face, Press } from './Face'
import s from './material.module.css'

export function Time() {
  const [half, setHalf] = useState('AM')
  const [field, setField] = useState(0)
  return (
    <Face className={cn(s.surface, s.time)}>
      <span className={s.small}>Select time</span>
      <span className={s.clock}>
        {['07', '30'].map((digits, i) => (
          <Press key={digits} data-on={i === field || undefined} onClick={() => setField(i)}>
            {digits}
          </Press>
        ))}
        <span className={s.halves}>
          {['AM', 'PM'].map((name) => (
            <Press key={name} data-on={name === half || undefined} onClick={() => setHalf(name)}>
              {name}
            </Press>
          ))}
        </span>
      </span>
    </Face>
  )
}

/** Waves 20 wide that start and end in the middle. */
const wave = (count: number) => `M2 6${Array.from({ length: count }, () => 'q5 -7 10 0t10 0').join('')}`

export function Song() {
  const [playing, setPlaying] = useState(true)
  const Icon = playing ? Pause : Play
  return (
    <Face className={cn(s.surface, s.song)}>
      <Between>
        <span>
          <span className={s.name}>Night drive</span>
          <span className={s.small}>1:24 of 2:40</span>
        </span>
        <Press className={s.play} data-on={playing || undefined} onClick={() => setPlaying(!playing)}>
          <Icon size={18} fill="currentColor" strokeWidth={1} />
        </Press>
      </Between>
      <svg viewBox="0 0 220 12" fill="none" strokeWidth="4" strokeLinecap="round">
        <path d={playing ? wave(6) : 'M2 6h120'} stroke="var(--primary)" />
        <path d="M132 6h86" stroke="var(--track)" />
      </svg>
    </Face>
  )
}
