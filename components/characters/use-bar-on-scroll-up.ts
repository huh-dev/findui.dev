import { useEffect } from 'react'

/** Smaller movements than this do not count, so a resting finger does not make the bar jump in and out. */
const NOTICEABLE = 6

/** Marks <html> while the top bar should show further down the page: after scrolling up, until scrolling down. The CSS is in shell.module.css. */
export function useBarOnScrollUp(height = 58) {
  useEffect(() => {
    const root = document.documentElement
    let last = window.scrollY

    const onScroll = () => {
      // Safari scrolls past both ends and bounces back, which is not the visitor scrolling up.
      const y = Math.min(Math.max(window.scrollY, 0), root.scrollHeight - window.innerHeight)
      if (y <= 0) {
        delete root.dataset.barShown
        last = 0
        return
      }
      if (Math.abs(y - last) < NOTICEABLE) return
      if (y > last) delete root.dataset.barShown
      // Near the top the bar is still partly in view and scrolls back by itself.
      else if (y > height) root.dataset.barShown = ''
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      delete root.dataset.barShown
    }
  }, [height])
}
