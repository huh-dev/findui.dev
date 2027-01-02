import { Between, Face } from './Face'
import s from './untitled.module.css'

const TEAM = [
  { name: 'Olive', initials: 'OL', role: 'Design', tone: s.purple },
  { name: 'Kofi', initials: 'KO', role: 'Product', tone: s.blue },
  { name: 'Mei', initials: 'ME', role: 'Sales', tone: s.pink },
] as const

export const Team = () => (
  <Face className={s.card}>
    <span className={s.title}>
      Team members <span className={s.count}>24 people</span>
    </span>
    {TEAM.map(({ name, initials, role, tone }) => (
      <Between key={name} className={s.row}>
        <span className={s.person}>
          <i>{initials}</i>
          {name}
        </span>
        <span className={`${s.badge} ${tone}`}>{role}</span>
      </Between>
    ))}
  </Face>
)
