import type { Metadata } from 'next'

export const SITE_URL = 'https://findui.dev'

/** What people give their agent to connect to findui. app/mcp/route.ts answers there. */
export const MCP_URL = `${SITE_URL}/mcp`

/** Rounded down, because the front page is built without the database. */
export const LIBRARY_COUNT = 'more than 1,100'

type ShareImage = { url: string; width: number; height: number; alt: string }

const SHARE_IMAGE: ShareImage = { url: '/og.png', width: 1200, height: 630, alt: 'findui: find the UI library that fits your project' }

type Page = {
  title: string
  description: string
  /** Where the page is, from the first slash. Search engines count every other address of it as this one. */
  path: string
  image?: ShareImage
  /** The title already has the name of the site in it. */
  wholeTitle?: boolean
}

/** What search engines and shared links show of a page. A page that sets openGraph replaces all of the layout's, so every page gets everything here. */
export const pageMetadata = ({ title, description, path, image = SHARE_IMAGE, wholeTitle = false }: Page): Metadata => ({
  title: wholeTitle ? { absolute: title } : title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: 'findui', locale: 'en_US', type: 'website', images: [image] },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
})
