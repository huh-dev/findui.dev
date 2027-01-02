import { Heart, Zap } from 'lucide-react'
import { useState } from 'react'
import { Face, Press } from './Face'
import s from './daisy.module.css'

export function Likes() {
  const [liked, setLiked] = useState(false)
  return (
    <Face className={s.stats}>
      <span>
        <span className={s.label}>Likes</span>
        <span className={s.first}>{liked ? '2,561' : '2,560'}</span>
        <Press onClick={() => setLiked(!liked)} className={s.first}>
          <Heart size={22} fill={liked ? 'currentColor' : 'none'} />
        </Press>
      </span>
      <span>
        <span className={s.label}>Views</span>
        <span className={s.second}>48.2K</span>
        <Zap size={22} className={s.second} />
      </span>
    </Face>
  )
}

export const Chat = () => (
  <Face className={s.chat}>
    <span>Is the new version live?</span>
    <span>Yes, since noon</span>
    <span>Great, thanks!</span>
  </Face>
)
