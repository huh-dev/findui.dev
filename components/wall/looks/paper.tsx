import '@fontsource/neucha/latin-400.css'
import { Check, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Face, Press } from './Face'
import s from './paper.module.css'

const TASKS = ['Send the invoice', 'Review pull request', 'Book the flight'] as const

export function Todo() {
  const [done, setDone] = useState<readonly string[]>([TASKS[0]])
  return (
    <Face className={cn(s.paper, s.todo)}>
      <span className={s.title}>To do</span>
      {TASKS.map((task) => {
        const on = done.includes(task)
        return (
          <Press key={task} data-on={on || undefined} onClick={() => setDone(on ? done.filter((other) => other !== task) : [...done, task])}>
            <i>{on && <Check size={15} strokeWidth={3} />}</i>
            {task}
          </Press>
        )
      })}
    </Face>
  )
}

export const Notes = () => (
  <div className={s.notes}>
    <Face className={cn(s.paper, s.good)}>
      <Check size={17} />
      Your changes are saved
    </Face>
    <Face className={cn(s.paper, s.careful)}>
      <TriangleAlert size={17} />
      Your trial ends on Friday
    </Face>
  </div>
)
