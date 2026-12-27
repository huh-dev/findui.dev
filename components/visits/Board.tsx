'use client'

import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { SplitFlap } from '@/components/motion/split-flap'
import { reducedMotionQuery } from '@/lib/reduced-motion'
import s from './board.module.css'

const DIGITS = '0123456789'
/** How many flaps every tile turns when the board comes into view. */
const TURNS = 6
const STAGGER = 0.07

const turnBack = (digits: string) => digits.replace(/\d/g, (digit) => DIGITS[(Number(digit) + DIGITS.length - TURNS) % DIGITS.length])

/** A number on split-flap tiles. They turn to it once, when the reader scrolls to them. */
export function Board({ count }: { count: number }) {
  const board = useRef<HTMLDivElement>(null)
  const [waiting, setWaiting] = useState(false)

  useEffect(() => {
    const element = board.current
    if (!element || reducedMotionQuery().matches) return
    // Turned back only while it is off the screen, so nobody sees a wrong number that stands still.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setWaiting(true)
        } else if (entry.intersectionRatio >= 0.9) {
          setWaiting(false)
          observer.disconnect()
        }
      },
      { threshold: [0, 0.9] },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const number = count.toLocaleString('en')
  const groups = number.split(',')
  const digits = groups.join('').length
  const size: CSSProperties & Record<`--${string}`, number> = { '--digits': digits, '--commas': groups.length - 1 }

  return (
    <div ref={board} className={s.board} style={size}>
      <span className="sr-only">{number}</span>
      <div className={s.row} aria-hidden="true">
        {groups.map((group, index) => (
          // The last group keeps its key when the number gets a group more.
          <Fragment key={groups.length - index}>
            {index > 0 && <span className={s.comma}>,</span>}
            <SplitFlap
              value={waiting ? turnBack(group) : group}
              characters={DIGITS}
              flipDuration={0.095}
              stagger={STAGGER}
              delay={groups.slice(0, index).join('').length * STAGGER}
              className={s.group}
              tileClassName={s.tile}
            />
          </Fragment>
        ))}
      </div>
    </div>
  )
}
