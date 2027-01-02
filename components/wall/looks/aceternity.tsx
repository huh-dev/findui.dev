import { Nfc } from 'lucide-react'
import { Between, Face } from './Face'
import s from './aceternity.module.css'

export const Payment = () => (
  <Face className={s.card}>
    <Between>
      Business card
      <Nfc size={20} />
    </Between>
    <span className={s.number}>•••• 4821</span>
    <Between className={s.soft}>
      Expires
      <span>09/29</span>
    </Between>
  </Face>
)
