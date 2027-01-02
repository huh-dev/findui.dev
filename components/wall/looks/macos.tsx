import { Trash2 } from 'lucide-react'
import { Face, Press } from './Face'
import s from './macos.module.css'

export const EmptyBin = () => (
  <Face className={s.alert}>
    <i>
      <Trash2 size={20} />
    </i>
    <span className={s.question}>Empty the bin?</span>
    <span className={s.text}>You can’t undo this.</span>
    <span className={s.buttons}>
      <Press>Cancel</Press>
      <Press>Empty bin</Press>
    </span>
  </Face>
)
