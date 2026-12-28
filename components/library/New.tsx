import clsx from 'clsx'
import s from './most-used.module.css'

/** The small badge next to the name of a library that was added in the last 7 days. */
export const New = () => <span className={clsx(s.badge, s.new)}>New</span>
