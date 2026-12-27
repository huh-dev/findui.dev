import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

/** Everything is open, /api too: agents read the catalog there, and some of them follow this file. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE_URL}/sitemap.xml` }
}
