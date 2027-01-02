import { Check } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Face, Press } from './Face'
import s from './antd.module.css'

const INVOICES = [
  { id: '#2041', status: 'Paid', tone: s.green, amount: '$320.00' },
  { id: '#2042', status: 'Pending', tone: s.gold, amount: '$84.50' },
  { id: '#2043', status: 'Overdue', tone: s.red, amount: '$1,190.00' },
] as const

export const Invoices = () => (
  <Face className={cn(s.card, s.table)}>
    <span>
      <b>Invoice</b>
      <b>Status</b>
      <b>Amount</b>
    </span>
    {INVOICES.map(({ id, status, tone, amount }) => (
      <span key={id}>
        <span className={s.link}>{id}</span>
        <span>
          <span className={cn(s.tag, tone)}>{status}</span>
        </span>
        <span>{amount}</span>
      </span>
    ))}
  </Face>
)

const STEPS = ['Cart', 'Address', 'Pay'] as const

export function Steps() {
  const [step, setStep] = useState(1)
  return (
    <Face className={cn(s.card, s.steps)}>
      {STEPS.map((name, i) => (
        <Press key={name} data-state={i < step ? 'done' : i === step ? 'now' : undefined} onClick={() => setStep(i)}>
          <i>{i < step ? <Check size={15} strokeWidth={2.5} /> : i + 1}</i>
          {name}
        </Press>
      ))}
    </Face>
  )
}
