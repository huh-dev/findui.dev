import type { MetadataRoute } from 'next'
import { getAllIds } from '@/lib/catalog/browse'
import { libraryAddress } from '@/lib/catalog/filters'
import { SITE_URL } from '@/lib/seo'

/** The build has no database, so this is made when it is asked for. */
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { frameworks, libraries } = await getAllIds()
  const paths = ['', '/library', '/docs', '/about', ...frameworks.map((framework) => libraryAddress({ framework })), ...libraries.map((id) => `/library/${id}`)]
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }))
}
