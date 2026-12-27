const OWNER = 'huh-dev'
export const REPO = `${OWNER}/findui.dev`
export const REPO_URL = `https://github.com/${REPO}`
export const SPONSOR_URL = `https://github.com/sponsors/${OWNER}`

/** The star count, refreshed at most once an hour. Null when GitHub does not answer. */
export async function getStars(): Promise<number | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(3000),
    })
    // Not public yet, so nobody can have starred it.
    if (response.status === 404) return 0
    if (!response.ok) return null
    const { stargazers_count: stars }: { stargazers_count?: unknown } = await response.json()
    return typeof stars === 'number' ? stars : null
  } catch {
    return null
  }
}
