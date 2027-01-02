import { CreditCard, MessageSquare, UserPlus, type LucideIcon } from 'lucide-react'
import { Face } from './Face'
import s from './magic.module.css'

export const Terminal = () => (
  <Face className={s.terminal}>
    <span className={s.dots}>
      <i />
      <i />
      <i />
    </span>
    <span>&gt; npm run deploy</span>
    <span className={s.done}>✔ Types checked</span>
    <span className={s.done}>✔ 42 tests passed</span>
    <span className={s.done}>✔ Built in 3.1s</span>
    <span className={s.link}>ℹ Live in 2 regions</span>
  </Face>
)

const NEWS: readonly { title: string; ago: string; color: string; Icon: LucideIcon }[] = [
  { title: 'New message', ago: '5m ago', color: '#ff3d71', Icon: MessageSquare },
  { title: 'User signed up', ago: '10m ago', color: '#ffb800', Icon: UserPlus },
  { title: 'Payment received', ago: '15m ago', color: '#00c9a7', Icon: CreditCard },
]

export const News = () => (
  <div className={s.news}>
    {NEWS.map(({ title, ago, color, Icon }) => (
      <Face key={title} className={s.item}>
        <i style={{ background: color }}>
          <Icon size={17} />
        </i>
        <span>
          <span className={s.title}>{title}</span>
          <span className={s.ago}>{ago}</span>
        </span>
      </Face>
    ))}
  </div>
)
