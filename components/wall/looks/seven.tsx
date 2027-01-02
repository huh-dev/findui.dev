import { Face, Press } from './Face'
import s from './seven.module.css'

export const CopyWindow = () => (
  <Face className={s.window}>
    <span className={s.bar}>
      Copying 12 items
      <span className={s.controls}>
        <i />
        <i />
        <i />
      </span>
    </span>
    <span className={s.body}>
      <span>From Photos to Backup</span>
      <span className={s.progress}>
        <i />
      </span>
      <span className={s.foot}>
        About 2 minutes left
        <Press className={s.button}>Cancel</Press>
      </span>
    </span>
  </Face>
)
