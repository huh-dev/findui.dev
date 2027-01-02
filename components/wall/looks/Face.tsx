import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import s from './face.module.css'

/** Something to press that the keyboard skips. See Wall. */
export const Press = (props: ComponentProps<'button'>) => <button type="button" tabIndex={-1} {...props} />

/** The outside of an example. What it looks like comes from the library's own file. */
export const Face = ({ className, ...props }: ComponentProps<'div'>) => <div className={cn(s.face, className)} {...props} />

/** A line with something at each end. */
export const Between = ({ className, ...props }: ComponentProps<'span'>) => <span className={cn(s.between, className)} {...props} />
