import 'server-only'
import { chromium, type Page } from 'playwright-core'
import sharp from 'sharp'
import { FEATURED, getCatalog } from '@/lib/catalog'
import { PICTURE } from '@/lib/catalog/picture-sizes'
import { getLinks, isEmpty, lastWord, open, openContext, takeDark, takeLight, type Taken } from '@/lib/site-pictures/take.mjs'
import { describe, describeLook, getNotes } from './describe'
import { Problem } from './problem'
import { getPublicAddress, startPublicProxy } from './public-proxy'
import type { DraftPicture, ReadEvent } from './types'

/** Some sites never stop loading. */
const MOST_PICTURE_TIME = 150_000
const MOST_HOME = 9000
const MOST_PAGE = 5000
const MOST_LINKS = 200

type Link = { url: string; text: string }

/** Pages that say what the home page often leaves out. */
const ALSO_READ = [/^(installation|install|getting-started|get-started|quick-?start)$/, /^(components|all-components|overview)$/, /^(pricing|pro|license)$/]

/** "https://www.shark-ui.com/?ref=x" and "shark-ui.com" are the same site. */
export function toSite(given: string) {
  const address = /^https?:\/\//i.test(given.trim()) ? given.trim() : `https://${given.trim()}`
  if (!URL.canParse(address)) return null
  const { hostname, pathname, port, username } = new URL(address)
  if (!hostname.includes('.') || port || username) return null
  return `${hostname.replace(/^www\./, '')}${pathname.replace(/\/+$/, '')}`
}

const toId = (name: string) =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 36)
    .replace(/^-|-$/g, '')

const getText = (page: Page, most: number) =>
  page.evaluate((length) => {
    const description = document.querySelector('meta[name=description]')?.getAttribute('content') ?? ''
    return `${document.title}\n${description}\n${document.body.innerText.replace(/\n\s*\n+/g, '\n').slice(0, length)}`
  }, most)

/** The licence, and whether someone still works on it. */
async function readRepository(page: Page, home: string) {
  const link = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href*="github.com/"]')].map(({ href }) => href))
  const [, owner, name] = [home, ...link].map((url) => /github\.com\/([\w.-]+)\/([\w.-]+)/.exec(url)).find((found) => found && found[1] !== 'sponsors') ?? []
  if (!owner || !name) return ''
  const get = (url: string) => fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) }).catch(() => null)
  const [about, readme] = await Promise.all([get(`https://api.github.com/repos/${owner}/${name}`), get(`https://raw.githubusercontent.com/${owner}/${name}/HEAD/README.md`)])
  const facts = about?.ok ? ((await about.json()) as { license?: { spdx_id?: string } | null; archived?: boolean; pushed_at?: string; stargazers_count?: number; description?: string }) : null
  return [
    `\n# The repository github.com/${owner}/${name}`,
    facts && `License: ${facts.license?.spdx_id ?? 'not known'}. Archived: ${facts.archived ? 'yes' : 'no'}. Last commit: ${facts.pushed_at}. Stars: ${facts.stargazers_count}. ${facts.description ?? ''}`,
    readme?.ok && (await readme.text()).slice(0, MOST_PAGE),
  ]
    .filter(Boolean)
    .join('\n')
}

/** Every link once, with its address, so example pages can be picked from them. */
const listLinks = (links: readonly Link[]) =>
  [...new Map(links.map(({ url, text }) => [url, text.replace(/\s+/g, ' ')])).entries()]
    .slice(0, MOST_LINKS)
    // The text of a link can be a whole card.
    .map(([url, text]) => `${text.slice(0, 50)}: ${url}`)
    .join('\n')

/** The words of the home page and of a few pages that have the rest, and every link on them. */
async function readWords(page: Page, site: string) {
  try {
    await open(page, `https://${site}`)
  } catch (error) {
    console.error('The site did not open', error)
    if (error instanceof Error && error.message.includes('check for robots')) throw new Problem(`${site} shows an error or a check for robots, so it cannot be read.`)
    throw new Problem(`${site} did not open. Check the link, then try again.`)
  }
  const home = page.url()
  const links = await getLinks(page)
  const all = [...links]
  let words = `# The home page\n${await getText(page, MOST_HOME)}\n\n# What it links to\n${listLinks(links)}\n${await readRepository(page, home)}`
  for (const pattern of ALSO_READ) {
    const next = links.find(({ url }) => url !== home && pattern.test(lastWord(url)))
    if (!next || !(await open(page, next.url).then(() => true, () => false))) continue
    const seen = new Set(all.map(({ url }) => url))
    const more = (await getLinks(page)).filter(({ url }) => !seen.has(url))
    all.push(...more)
    words += `\n\n# ${next.url}\n${await getText(page, MOST_PAGE)}\nMore links:\n${listLinks(more)}`
  }
  return { words, addresses: new Set(all.map(({ url }) => url)) }
}

const toAddress = async (picture: Buffer) =>
  `data:image/webp;base64,${(await sharp(picture).resize(PICTURE.width, PICTURE.height, { fit: 'inside' }).webp({ quality: 94 }).toBuffer()).toString('base64')}`

async function takePictures(pages: { light: Page; dark: Page }, library: Parameters<typeof takeLight>[1]) {
  const pictures: DraftPicture[] = []
  // Closing the pages makes whatever still waits for them stop. What was taken by then is kept.
  const timer = setTimeout(() => void Promise.all([pages.light.close(), pages.dark.close()]).catch(() => {}), MOST_PICTURE_TIME)
  try {
    const found: Taken[] = await takeLight(pages.light, library)
    for (const one of found) {
      if (await isEmpty(one.picture)) continue
      const night = await takeDark(pages.dark, one).catch(() => null)
      pictures.push({ light: await toAddress(one.picture), dark: night && (await toAddress(night)) })
    }
  } catch (error) {
    console.error('Not all pictures were taken', error)
  } finally {
    clearTimeout(timer)
  }
  return pictures
}

/** Reads one site and says how far it is. `again` updates a library that is in the catalog already. */
export async function* readSite(site: string, again: boolean, signal: AbortSignal): AsyncGenerator<ReadEvent> {
  yield { type: 'step', step: 'open' }
  const { frameworks, libraries } = await getCatalog()
  const all = [...FEATURED, ...libraries]
  const known = all.find((one) => toSite(one.site)?.toLowerCase() === site.toLowerCase())
  const fixed = FEATURED.some(({ id }) => id === known?.id)
  if (known && (fixed || !again)) return yield { type: 'known', id: known.id, name: known.name, fixed }
  await getPublicAddress(site.split('/')[0] ?? '').catch(() => {
    throw new Problem(`${site} did not open. Check the link, then try again.`)
  })

  const proxy = await startPublicProxy()
  const browser = await chromium.launch({ chromiumSandbox: true, proxy: { server: proxy.address, bypass: '<-loopback>' } }).catch((error: unknown) => {
    proxy.close()
    console.error('The browser did not start', error)
    throw new Problem('The browser on the server did not start.')
  })
  const stop = () => void browser.close().catch(() => {})
  signal.addEventListener('abort', stop, { once: true })
  try {
    const [light, dark] = await Promise.all([openContext(browser, 'light'), openContext(browser, 'dark')])
    const pages = { light: await light.newPage(), dark: await dark.newPage() }
    const { words, addresses } = await readWords(pages.light, site)

    yield { type: 'step', step: 'facts' }
    const facts = await describe(words, { id: known?.id ?? 'new', site: known?.site ?? site, frameworks }, signal)
    let { draft } = facts
    const warnings = facts.doubt ? [facts.doubt] : []
    if (!known) {
      const ids = new Set(all.map(({ id }) => id))
      const id = toId(draft.name) || toId(site)
      const twin = all.find((one) => one.id === id)
      if (twin) warnings.push(`There is already a library called ${twin.name}, at ${twin.site}. Check that this is another one.`)
      const free = [id, `${id}-${draft.frameworks[0] ?? 'ui'}`.slice(0, 40), ...Array.from({ length: 9 }, (_, i) => `${id}-${i + 2}`)].find((one) => !ids.has(one))
      draft = { ...draft, id: free ?? id }
    }
    yield { type: 'facts', draft }

    yield { type: 'step', step: 'pictures' }
    let pictures = await takePictures(pages, { ...draft, examples: facts.examples.filter((url) => addresses.has(url)) })
    signal.throwIfAborted()
    if (pictures.length > 0) {
      yield { type: 'step', step: 'look' }
      const look = await describeLook(draft, pictures, signal)
      draft = look.draft
      pictures = look.good
    }
    if (pictures.length === 0) warnings.push('No good pictures were found on the site.')
    yield { type: 'ready', draft, pictures, notes: getNotes(draft, facts.notStated), warnings }
  } finally {
    signal.removeEventListener('abort', stop)
    await browser.close().catch(() => {})
    proxy.close()
  }
}
