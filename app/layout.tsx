import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/mona-sans/wght.css'
import '@fontsource-variable/quicksand/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import '@/components/arc/foundation.css'
import './globals.css'
import { StarsProvider } from '@/components/characters/StarButton'
import { PageChange } from '@/components/page-change/PageChange'
import { CountVisit } from '@/components/visits/CountVisit'
import { getStars } from '@/lib/github'
import { SITE_URL } from '@/lib/seo'
import { Providers } from './providers'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'findui', template: '%s | findui' },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const stars = await getStars()
  return (
    // next-themes writes data-theme before paint, so the server markup differs from the client on purpose.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Providers>
          <StarsProvider stars={stars}>{children}</StarsProvider>
        </Providers>
        <PageChange />
        <CountVisit />
      </body>
    </html>
  )
}
