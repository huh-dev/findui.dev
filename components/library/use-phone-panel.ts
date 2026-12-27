import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

/** The filters are next to the libraries, and on a phone they open over the whole screen. This is the width where that changes. */
const PHONE = '(max-width: 859px)'

/** While the panel is open the page behind it stays where it is, and the keyboard stays in the panel. */
export function usePhonePanel() {
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const phone = matchMedia(PHONE)
    const close = () => !phone.matches && setOpen(false)
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    panel.current?.focus()
    phone.addEventListener('change', close)
    return () => {
      document.documentElement.style.overflow = overflow
      phone.removeEventListener('change', close)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    // The button is behind the panel until it has closed.
    requestAnimationFrame(() => button.current?.focus())
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return
    if (event.key === 'Escape') return close()
    if (event.key !== 'Tab' || !panel.current) return
    // A group of radios is one stop: the chosen one.
    const stops = [...panel.current.querySelectorAll<HTMLElement>('button, input:not(:disabled):not([type="radio"]:not(:checked))')].filter((one) => one.offsetParent)
    const [first, last] = [stops[0], stops.at(-1)]
    const leaving = event.shiftKey ? [first, panel.current].includes(document.activeElement as HTMLElement) : document.activeElement === last
    if (!leaving) return
    event.preventDefault()
    ;(event.shiftKey ? last : first)?.focus()
  }

  return { open, setOpen, close, panel, button, onKeyDown }
}
