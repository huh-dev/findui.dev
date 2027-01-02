import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Face, Press } from './Face'
import s from './shadcn.module.css'

const ORDERS = [84, 112, 71, 134, 186, 123, 93, 148, 167, 104, 142, 78] as const
const MOST = Math.max(...ORDERS)

export function Orders() {
  const [day, setDay] = useState(4)
  return (
    <Face className={cn(s.card, s.orders)}>
      <span className={s.head}>
        <span>
          Orders
          <span className={s.soft}>January {day + 1}</span>
        </span>
        <span className={s.total}>{ORDERS[day]}</span>
      </span>
      <span className={s.bars}>
        {ORDERS.map((count, i) => (
          <Press key={i} data-on={i === day || undefined} style={{ height: `${(count / MOST) * 100}%` }} onClick={() => setDay(i)} />
        ))}
      </span>
    </Face>
  )
}

export const Code = () => (
  <Face className={cn(s.card, s.otp)}>
    <span>Enter the code</span>
    <span className={s.slots}>
      {['4', '8', '2', '', '', ''].map((digit, i) => (
        <span key={i} data-on={i === 3 || undefined}>
          {digit}
        </span>
      ))}
    </span>
  </Face>
)
