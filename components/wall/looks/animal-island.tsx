import { Minus, Plus, Star } from 'lucide-react'
import { useState } from 'react'
import { Between, Face, Press } from './Face'
import s from './animal-island.module.css'

export function Booking() {
  const [guests, setGuests] = useState(3)
  const [stars, setStars] = useState(4)
  return (
    <Face className={s.island}>
      <span className={s.card}>
        <Between>
          Guests
          <span className={s.amount}>
            <Press onClick={() => setGuests(Math.max(1, guests - 1))}>
              <Minus size={15} strokeWidth={3} />
            </Press>
            <span>{guests}</span>
            <Press onClick={() => setGuests(Math.min(99, guests + 1))}>
              <Plus size={15} strokeWidth={3} />
            </Press>
          </span>
        </Between>
        <Between>
          Rating
          <span className={s.stars}>
            {[1, 2, 3, 4, 5].map((count) => (
              <Press key={count} data-on={count <= stars || undefined} onClick={() => setStars(count)}>
                <Star size={19} fill="currentColor" />
              </Press>
            ))}
          </span>
        </Between>
      </span>
    </Face>
  )
}
