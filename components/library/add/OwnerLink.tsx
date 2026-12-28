'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useToast } from '@/components/ToastProvider'

const KEY = /^#key=(.+)$/

/** The private link is /library#key=... A browser never sends the part after # to a server by itself, so the key stays out of every log. */
export function OwnerLink() {
  const router = useRouter()
  const toast = useToast()
  useEffect(() => {
    const read = async () => {
      const [, key] = KEY.exec(location.hash) ?? []
      if (!key) return
      const answer = await fetch('/api/owner', { method: 'POST', body: key }).catch(() => null)
      // It should not stay in the address bar, where it is easy to share by accident. Only from here on does the router notice
      // it. Any earlier, or with its own state instead of null, it puts the key back at the next refresh.
      history.replaceState(null, '', location.pathname + location.search)
      if (!answer?.ok) return toast('This link does not work', answer ? 'The key in it is not right.' : 'The server did not answer.')
      toast('You can add libraries on this device')
      router.refresh()
    }
    void read()
    // Pasting the link while the library is open does not load the page again.
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [router, toast])
  return null
}
