import type { Metadata } from 'next'
import { Home } from '@/components/characters/Home'
import { JsonLd } from '@/components/JsonLd'
import { LIBRARY_COUNT, pageMetadata, SITE_URL } from '@/lib/seo'

const description = `Compare ${LIBRARY_COUNT} UI libraries for React, Vue, Flutter and more. See what each one is good at, or let your coding agent pick the one that fits.`

export const metadata: Metadata = pageMetadata({ title: 'findui: find the UI library that fits your project', wholeTitle: true, description, path: '/' })

export default function HomePage() {
  return (
    <>
      <JsonLd data={{ '@type': 'WebSite', name: 'findui', alternateName: 'findui.dev', url: `${SITE_URL}/`, description }} />
      <Home />
    </>
  )
}
