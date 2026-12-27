import type { Metadata } from 'next'
import { Home } from '@/components/characters/Home'
import { LIBRARIES } from '@/lib/libraries'

const title = 'findui: find the UI library that fits your project'
const description = `Compare ${LIBRARIES.length} UI libraries: what each one is good at, what it needs and when to skip it. Or copy one prompt and let your coding agent pick.`

export const metadata: Metadata = { title: { absolute: title }, description, openGraph: { title, description, url: '/', siteName: 'findui', type: 'website' } }

export default function HomePage() {
  return <Home />
}
