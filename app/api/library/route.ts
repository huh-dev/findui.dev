import { browse } from '@/lib/catalog/browse'
import { readFilters } from '@/lib/catalog/filters'

/** The next libraries for someone who scrolls down on /library. It takes the same address as the page. */
export async function GET(request: Request) {
  const { libraries, next } = await browse(readFilters(Object.fromEntries(new URL(request.url).searchParams)))
  return Response.json({ libraries, next })
}
