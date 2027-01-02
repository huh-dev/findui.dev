import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { Between, Face, Press } from './Face'
import s from './neobrutalism.module.css'

export const Price = () => (
  <Face className={s.price}>
    <Between>
      <span className={s.name}>Team plan</span>
      <span className={s.tag}>New</span>
    </Between>
    <span className={s.cost}>
      $12 <small>a month</small>
    </span>
    <Press className={s.button}>Start free trial</Press>
  </Face>
)

const QUESTIONS = [
  { question: 'Can I cancel?', answer: 'Yes, at any time.' },
  { question: 'Is there a trial?', answer: 'Yes, for 14 days.' },
] as const

/** One answer is always open, so the card keeps its height. */
export function Questions() {
  const [open, setOpen] = useState(0)
  return (
    <Face className={s.questions}>
      {QUESTIONS.map(({ question, answer }, i) => (
        <Press key={question} data-on={i === open || undefined} onClick={() => setOpen(i)}>
          <Between>
            {question}
            <ChevronDown size={16} strokeWidth={2.5} />
          </Between>
          {i === open && <span className={s.answer}>{answer}</span>}
        </Press>
      ))}
    </Face>
  )
}
