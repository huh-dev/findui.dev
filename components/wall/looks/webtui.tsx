import { Face } from './Face'
import s from './webtui.module.css'

const LOADS = [
  { name: 'cpu', load: 64, tone: s.green },
  { name: 'mem', load: 82, tone: s.peach },
  { name: 'net', load: 37, tone: s.blue },
] as const

const WIDTH = 14

export const Monitor = () => (
  <Face className={s.screen}>
    <span className={s.box}>
      <span className={s.title}>monitor</span>
      {LOADS.map(({ name, load, tone }) => {
        const full = Math.round((load / 100) * WIDTH)
        return (
          <span key={name} className={s.line}>
            {name}
            <span>
              <span className={tone}>{'█'.repeat(full)}</span>
              <span className={s.rest}>{'░'.repeat(WIDTH - full)}</span>
            </span>
            {load}%
          </span>
        )
      })}
    </span>
  </Face>
)
