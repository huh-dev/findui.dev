import { useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useOptimistic, useRef, useState, useTransition } from 'react'
import { libraryAddress, type Filters } from '@/lib/catalog/filters'

/** Long enough to type the next letter. */
const TYPING_MS = 250

/** Every choice is a new address, so the server sends only what fits, and a link or the back button brings it back. */
export function useFilters(filters: Filters) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  // A box is ticked at once, also when the libraries take a moment.
  const [shown, setShown] = useOptimistic(filters)
  const [text, setText] = useState(filters.search)
  const [asked, setAsked] = useState(filters.search)
  const [seen, setSeen] = useState(filters.search)
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const top = useRef<HTMLDivElement>(null)
  const changed = useRef(false)
  const address = libraryAddress(filters)

  // A search that did not come from the field, such as from the back button. The answer to our own must not undo what was typed since.
  if (filters.search !== seen) {
    setSeen(filters.search)
    if (!pending && filters.search !== asked) {
      setAsked(filters.search)
      setText(filters.search)
    }
  }

  useEffect(() => () => clearTimeout(typing.current), [])

  // Far down the list a new choice starts at its first library. The back button keeps its own place.
  useLayoutEffect(() => {
    if (!changed.current) return
    changed.current = false
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView()
  }, [address])

  const go = (change: Partial<Filters>, how: 'push' | 'replace' = 'push') => {
    clearTimeout(typing.current)
    const next: Filters = { ...shown, search: text.trim(), page: 1, ...change }
    const to = libraryAddress(next)
    changed.current = to !== address
    setAsked(next.search)
    // A choice can take words out of the search. What someone types stays as it is, also the space at the end.
    if (how === 'push' && change.search !== undefined) setText(change.search)
    startTransition(() => {
      setShown(next)
      router[how](to, { scroll: false })
    })
  }

  const search = (value: string) => {
    setText(value)
    clearTimeout(typing.current)
    // One search is one step for the back button, not one per letter.
    typing.current = setTimeout(() => go({ search: value.trim() }, 'replace'), TYPING_MS)
  }

  return { shown, text, pending, top, go, search }
}
