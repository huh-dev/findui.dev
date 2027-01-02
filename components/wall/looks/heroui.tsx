import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Between, Face, Press } from './Face'
import s from './heroui.module.css'

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const

/** January 2027 starts on a Friday. */
export function Calendar() {
  const [day, setDay] = useState(14)
  return (
    <Face className={s.card}>
      <Between className={s.month}>
        January 2027
        <span>
          <ChevronLeft size={16} />
          <ChevronRight size={16} />
        </span>
      </Between>
      <span className={s.days}>
        {WEEKDAYS.map((name, i) => (
          <span key={i}>{name}</span>
        ))}
        {Array.from({ length: 31 }, (_, i) => i + 1).map((date) => (
          <Press key={date} data-on={date === day || undefined} onClick={() => setDay(date)}>
            {date}
          </Press>
        ))}
      </span>
    </Face>
  )
}

export function Alerts() {
  const [on, setOn] = useState<readonly string[]>(['Email alerts'])
  return (
    <Face className={s.card}>
      {['Email alerts', 'Weekly report'].map((name) => {
        const chosen = on.includes(name)
        return (
          <Between key={name} className={s.row}>
            {name}
            <Press className={s.switch} data-on={chosen || undefined} onClick={() => setOn(chosen ? on.filter((other) => other !== name) : [...on, name])} />
          </Between>
        )
      })}
    </Face>
  )
}
