import { unstable_cache } from 'next/cache'

const OWNER = 'huh-dev'
export const REPO = `${OWNER}/findui.dev`
export const REPO_URL = `https://github.com/${REPO}`
export const SPONSOR_URL = 'https://buymeacoffee.com/huh_dev'

/** Asks at most once an hour. It throws when GitHub does not answer, because then Next.js keeps the last number. */
const askForStars = unstable_cache(
  async () => {
    const response = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(3000),
    })
    // Not public yet, so nobody can have starred it.
    if (response.status === 404) return 0
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
    const { stargazers_count: stars }: { stargazers_count?: unknown } = await response.json()
    if (typeof stars !== 'number') throw new Error('GitHub sent no star count')
    return stars
  },
  ['github-stars', REPO],
  { revalidate: 3600 },
)

/** The star count. Null only when GitHub has never answered. */
export async function getStars(): Promise<number | null> {
  try {
    return await askForStars()
  } catch {
    return null
  }
}
