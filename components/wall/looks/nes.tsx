import '@fontsource/press-start-2p/latin-400.css'
import { useState } from 'react'
import { Between, Face, Press } from './Face'
import s from './nes.module.css'

export function SaveGame() {
  const [saved, setSaved] = useState(false)
  return (
    <Face className={s.box}>
      <span>{saved ? 'Game saved!' : 'Save game?'}</span>
      <span className={s.quiet}>World 3, 12 coins</span>
      <span className={s.buttons}>
        <Press className={s.yes} onClick={() => setSaved(true)}>
          Yes
        </Press>
        <Press className={s.no} onClick={() => setSaved(false)}>
          No
        </Press>
      </span>
    </Face>
  )
}

const HEART = 'M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z'

export function Power() {
  const [lives, setLives] = useState(3)
  return (
    <Face className={s.box}>
      <Between>
        Level 7
        <span className={s.hearts}>
          {[1, 2, 3, 4].map((count) => (
            <Press key={count} data-on={count <= lives || undefined} onClick={() => setLives(count)}>
              <svg viewBox="0 0 9 8" width="18" height="16" shapeRendering="crispEdges">
                <path d={HEART} fill="currentColor" />
              </svg>
            </Press>
          ))}
        </span>
      </Between>
      <span className={s.bar}>
        <i style={{ width: `${lives * 25}%` }} />
      </span>
    </Face>
  )
}
