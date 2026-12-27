/* Finds up to three pictures of the libraries in db/catalog.json on their own sites, in light and dark. The page of a library shows
   one large and two small ones, so three different parts are the goal, and a library that does one thing can have one.
   No positions to measure: it looks for examples on component pages, in Storybook or in the readme, and else takes the top of the
   home page. Playwright is not a dependency of this project. To run it:

     pnpm dlx playwright install chromium-headless-shell
     pnpm add -D playwright
     node scripts/find-pictures.mjs                every library without a file in pictures/
     node scripts/find-pictures.mjs vuetify bulma  only these, again

   Open pictures/review.html afterwards and delete the files that are wrong. Then send the rest with: pnpm pictures:push
   The libraries in lib/libraries.ts have hand-picked pictures, which scripts/library-pictures.mjs takes. */
import { writeFileSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import sharp from 'sharp'

const OUT = new URL('../pictures/', import.meta.url)
/** Each has a browser of its own, because pages in one browser wait for each other's pictures. */
const AT_ONCE = 12
/** A browser that has been open for long gets slow. */
const PER_BROWSER = 25
const MOST = 3
/** Per library. Some sites never stop loading. */
const MOST_TIME = 150_000
const VIEW = { width: 1280, height: 1000 }
const RATIO = 3 / 2
/** In page pixels. The picture has twice as many. */
const NARROWEST = 420
const PAGES_TO_TRY = 9
/** Below this there is little to see, such as one small button. */
const GOOD = 16

/** The parts that show a design best, for each word in `covers`. */
const SHOWS = {
  charts: ['area-chart', 'line-chart', 'line', 'bar-chart', 'bar', 'pie-chart', 'pie', 'radar', 'heatmap', 'chart', 'charts'],
  chat: ['chat', 'message', 'conversation'],
  tables: ['data-table', 'table', 'datagrid', 'data-grid'],
  dates: ['calendar', 'date-picker', 'datepicker'],
  navigation: ['tabs', 'stepper', 'menu'],
  forms: ['select', 'slider', 'checkbox', 'form', 'input'],
  basics: ['card', 'cards', 'button', 'buttons', 'alert'],
  overlays: ['dialog', 'modal', 'toast', 'popover', 'drawer'],
  media: ['carousel', 'gallery', 'video-player', 'audio-player'],
  marketing: ['pricing', 'hero', 'bento-grid'],
  effects: ['marquee', 'text'],
  files: ['file-upload', 'upload', 'dropzone'],
}
/** A foundation is known by its everyday parts, and an addition by what it adds. Each line is one kind, so the pictures show different ones. */
const EVERYDAY = [
  ['card', 'cards'],
  ['data-table', 'table', 'tables', 'data-grid', 'datagrid'],
  ['form', 'forms', 'input', 'text-field', 'textfield', 'select', 'checkbox'],
  ['calendar', 'date-picker', 'datepicker'],
  ['tabs', 'tab', 'navigation-menu', 'menu'],
  ['alert', 'alerts', 'list-group', 'list', 'accordion'],
  ['button', 'buttons'],
  ['dialog', 'modal'],
  ['chart', 'charts', 'stepper', 'pagination', 'badge', 'avatar'],
]

const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Says no to cookies where it can, and takes away what still lies over the page. */
async function clear(page) {
  const no = page.getByRole('button', { name: /^(reject|decline|deny|refuse|only (essential|necessary)|(essential|necessary)( cookies)? only|no,? thanks|dismiss|close banner)/i }).first()
  await no.click({ timeout: 700 }).catch(() => {})
  await page.evaluate(() => {
    for (const element of document.querySelectorAll('body *')) {
      const style = getComputedStyle(element)
      if (style.position !== 'fixed' && style.position !== 'sticky') continue
      const about = `${element.id} ${element.className} ${element.textContent?.slice(0, 300)}`
      const { width, height } = element.getBoundingClientRect()
      const covers = width > innerWidth * 0.9 && height > innerHeight * 0.9
      if (/cookie|consent|gdpr/i.test(about) || (covers && !element.querySelector('h1') && /modal|dialog|overlay|popup|backdrop/i.test(`${element.id} ${element.className} ${element.getAttribute('role')}`))) element.remove()
    }
  })
}

async function open(page, url) {
  const answer = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20_000 })
  await page.waitForLoadState('load', { timeout: 8000 }).catch(() => {})
  await page.waitForTimeout(1500)
  if (answer && answer.status() >= 400) throw new Error(`${url} answered ${answer.status()}`)
  const text = await page.evaluate(() => `${document.title} ${document.body.innerText.slice(0, 600)}`)
  if (/verify you are human|just a moment|access denied|domain (is )?for sale|page not found|403 error|request could not be satisfied|forbidden|application error|site can.t be reached|\b404\b/i.test(text)) throw new Error(`${url} shows an error or a check for robots`)
  await clear(page)
}

/** Links on the same site, by the last word of their address. */
const getLinks = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('a[href]')]
      .filter(({ host, protocol }) => host.split('.').slice(-2).join('.') === location.host.split('.').slice(-2).join('.') && protocol.startsWith('http'))
      .map(({ href, textContent }) => ({ url: href.split('#')[0], text: textContent.trim() })),
  )

const lastWord = (url) => plain(new URL(url).pathname.split('/').filter(Boolean).at(-1)?.replace(/\.html?$/, '') ?? '')

/** One address for each wanted part. The shortest wins, because longer ones are often older versions or other languages. */
function findPages(links, wanted) {
  const byWord = new Map()
  for (const { url, text } of links) {
    if (/blog|changelog|releases?\/|showcase|templates?\/|figma/i.test(url)) continue
    for (const word of new Set([lastWord(url), plain(text)])) {
      const single = word.replace(/^(react|vue|angular|svelte|ui)-|-component$/g, '').replace(/s$/, '')
      if (!byWord.has(single) || byWord.get(single).length > url.length) byWord.set(single, url)
    }
  }
  return [...new Set(wanted.flatMap((word) => byWord.get(word.replace(/s$/, '')) ?? []))]
}

/** Every address the site gives to search engines. Many component pages are not linked from the home page. */
async function getSitemap(page) {
  const read = async (url) => {
    const answer = await page.request.get(url, { timeout: 8000 }).catch(() => null)
    return answer?.ok() ? [...(await answer.text()).matchAll(/<loc>\s*([^<\s]+)/g)].map(([, loc]) => loc) : []
  }
  const { origin } = new URL(page.url())
  const first = await read(`${origin}/sitemap.xml`)
  const more = await Promise.all(first.filter((url) => url.endsWith('.xml')).slice(0, 4).map(read))
  return [...first, ...more.flat()].filter((url) => URL.canParse(url) && new URL(url).origin === origin && !url.endsWith('.xml')).map((url) => ({ url, text: '' }))
}

const WAYS_IN = [/^(all-)?components?$/, /component/, /^(examples?|demos?|gallery|storybook)$/, /^(docs|documentation|guide|getting-started|get-started|introduction|installation)$/]
const STEPS = 3
/** A home page can link to one or two parts, and then the full list is further in. */
const ENOUGH = 4

/** Component pages, from the home page, a few steps further in, or the sitemap. */
async function getComponentPages(page, wanted) {
  const visited = new Set()
  let links = await getLinks(page)
  for (let step = 0; step < STEPS; step++) {
    const pages = findPages(links, wanted)
    if (pages.length >= ENOUGH) return pages
    visited.add(page.url())
    const next = WAYS_IN.map((pattern) => links.find(({ url, text }) => !visited.has(url) && (pattern.test(plain(text)) || pattern.test(lastWord(url))))).find(Boolean)
    if (!next) break
    visited.add(next.url)
    await open(page, next.url).catch(() => {})
    links = [...links, ...(await getLinks(page))]
  }
  links.push(...(await getSitemap(page)))
  const pages = findPages(links, wanted)
  if (pages.length >= ENOUGH) return pages
  // Some sites only show their menu on the component pages themselves, so try where those usually are.
  const { origin } = new URL(page.url())
  for (const path of ['components/button', 'docs/components/button', 'components/buttons', 'en/components/buttons', 'component/button', 'docs/button']) {
    const url = `${origin}/${path}`
    const answer = await page.request.get(url, { timeout: 6000 }).catch(() => null)
    if (!answer?.ok() || !(await open(page, url).then(() => true, () => false))) continue
    links.push({ url, text: '' }, ...(await getLinks(page)))
    return findPages(links, wanted)
  }
  return pages
}

/** The best examples on the page that do not lie in each other, and how to find the same ones again. */
const findExamples = (page, count) =>
  page.evaluate((most) => {
    const visible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    const named = /(^|[-_\s])(preview|demo|example|showcase|playground|story|live|sandbox|usage)/i
    const unwanted = /sponsor|advert|\bads?\b|carbon-?ads|testimonial|customer|promo|banner|newsletter/i
    const root = document.querySelector('main, [role=main], article') ?? document.body
    // An example often has no name of its own, but its code comes right after it. A chart or a table can also stand alone.
    const beforeCode = [...root.querySelectorAll('pre')].slice(0, 12).flatMap((code) => {
      const found = []
      for (let at = code, step = 0; at && at !== root && step < 5; at = at.parentElement, step++) if (at.previousElementSibling) found.push(at.previousElementSibling)
      return found
    })
    const alone = [...root.querySelectorAll(/table|grid|data/i.test(location.pathname) ? 'svg, canvas, table, iframe' : 'svg, canvas, iframe')]
      .filter((one) => one.getBoundingClientRect().height > 180)
      .map((one) => {
        let at = one.parentElement
        // What holds a drawing can have no size of its own.
        while (at && at !== root && at.getBoundingClientRect().height < 100) at = at.parentElement
        return at
      })
    const isFree = (element) => !element.closest('nav, header, footer, aside, pre, code') && visible(element)
    const isWanted = (element) => {
      for (let at = element; at && at !== root; at = at.parentElement) if (unwanted.test(`${at.id} ${at.getAttribute('class') ?? ''}`)) return false
      if (element.querySelector('h1, a[rel~=sponsored], a[href*="utm_"]')) return false
      const words = element.textContent
      if (/upgrade to unlock|something went wrong|cannot find module|failed to (load|compile)|watch on youtube/i.test(words)) return false
      if (element.matches('video') || element.querySelector('video, iframe[src*="youtube"], iframe[src*="youtu.be"], iframe[src*="vimeo"]')) return false
      // An editor shows its code without a pre.
      if (element.querySelectorAll('.token, .cm-line, .view-line, [class*="hljs-"]').length > 5) return false
      // The menu of the site is a list of links and little else.
      const links = [...element.querySelectorAll('a[href]')].reduce((sum, one) => sum + one.textContent.trim().length, 0)
      if (element.querySelectorAll('a[href]').length > 3 && links > words.trim().length * 0.6) return false
      // A table that explains the settings of a component is not the component.
      const heads = [...element.querySelectorAll('th')].map((one) => one.textContent.trim().toLowerCase())
      return !heads.some((one) => /^(prop|props|property|parameter|attribute|option|type|default|description|class|class name|event|slot|token)s?$/.test(one))
    }
    const candidates = [...root.querySelectorAll('*')].filter((element) => {
      const words = `${element.id} ${element.getAttribute('class') ?? ''} ${element.getAttribute('data-slot') ?? ''} ${element.tagName} ${[...element.attributes].map(({ name }) => name).join(' ')}`
      return named.test(words)
    })
    const found = []
    for (const element of new Set([...candidates, ...beforeCode, ...alone])) {
      if (!isFree(element) || !isWanted(element)) continue
      const box = element.getBoundingClientRect()
      if (box.width < 260 || box.height < 70 || box.width > 1200 || box.height > 1400) continue
      const code = [...element.querySelectorAll('pre, code')].filter(visible).reduce((sum, one) => sum + one.getBoundingClientRect().height, 0)
      if (code > box.height * 0.25) continue
      const parts = [...element.querySelectorAll('button, input, select, table, svg, canvas, img, iframe, [role], [class*=card i], [class*=btn i]')].filter(visible).length + (element.querySelector('iframe') ? 8 : 0)
      const prose = [...element.querySelectorAll('p, h1, h2')].filter(visible).reduce((sum, one) => sum + one.textContent.length, 0)
      if (parts === 0 || prose > 700) continue
      const score = Math.min(parts, 25) + Math.min(box.height, 500) / 25 - Math.max(0, box.top + scrollY - 900) / 150 - prose / 60
      found.push({ score, element, top: box.top + scrollY })
    }
    const best = []
    for (const one of found.sort((a, b) => b.score - a.score)) {
      if (best.length === most) break
      if (!best.some(({ element }) => element.contains(one.element) || one.element.contains(element))) best.push(one)
    }
    return best.map(({ score, element }) => {
    const path = []
    for (let at = element; at !== document.body && at.parentElement; at = at.parentElement) path.unshift(`:nth-child(${[...at.parentElement.children].indexOf(at) + 1})`)
      return { score, path: `body > ${path.join(' > ')}` }
    })
  }, count)

/** What to photograph: the parts inside the example with some room around them, in the shape of a tile. */
async function frame(page, path) {
  await page.locator(path).evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }), null, { timeout: 5000 })
  await page.waitForTimeout(1200)
  // A header that stays in view would lie over the example.
  await page.locator(path).evaluate((element) => {
    for (const one of document.querySelectorAll('body *')) {
      if (['fixed', 'sticky'].includes(getComputedStyle(one).position) && !one.contains(element) && !element.contains(one)) one.style.setProperty('visibility', 'hidden', 'important')
    }
    // The bar that belongs to the site, not to the example.
    for (const one of element.querySelectorAll('button, a, [role=tab], span')) {
      if (/^(preview|code|copy|copy code|view code|show code|open in .*|stackblitz|codesandbox|edit|playground|full ?screen)$/i.test(one.textContent.trim())) (one.closest('[role=tablist]') ?? one).style.setProperty('visibility', 'hidden', 'important')
    }
  })
  return page.locator(path).evaluate(
    (element, { ratio, narrowest }) => {
      const see = (one) => one.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      /** Something with an edge you can see, such as a card. */
      const isBox = (one) => {
        const { borderTopWidth, borderLeftWidth, borderTopColor, boxShadow } = getComputedStyle(one)
        return (parseFloat(borderTopWidth) > 0 && parseFloat(borderLeftWidth) > 0 && !/, 0\)$|transparent/.test(borderTopColor)) || /\d+px [1-9]\d*px|0px 0px 0px [1-9]/.test(boxShadow)
      }
      /** The part of a box inside its border and round corners. */
      const inside = (one) => {
        const { left, top, right, bottom } = one.getBoundingClientRect()
        const { borderTopLeftRadius, borderTopWidth } = getComputedStyle(one)
        const edge = 2 + parseFloat(borderTopWidth) + Math.min(parseFloat(borderTopLeftRadius) || 0, 32) * 0.3
        return { left: left + edge, top: top + edge, right: right - edge, bottom: bottom - edge }
      }
      const all = [...element.querySelectorAll('*')].filter(see)

      const cut = (outer) => {
        const boxes = all
          .filter((one) => one.children.length === 0 || one.matches('button, input, table, svg, canvas, img, iframe') || isBox(one))
          .map((one) => one.getBoundingClientRect())
          .filter(({ width, height, left, right, top, bottom }) => width > 4 && height > 4 && right > outer.left && left < outer.right && bottom > outer.top && top < outer.bottom)
        if (boxes.length === 0) return null
        const [wide, high] = [outer.right - outer.left, outer.bottom - outer.top]
        const left = Math.max(outer.left, Math.min(...boxes.map((one) => one.left)) - 36)
        const right = Math.min(outer.right, Math.max(...boxes.map((one) => one.right)) + 36)
        const top = Math.max(outer.top, Math.min(...boxes.map((one) => one.top)) - 36)
        const bottom = Math.min(outer.bottom, Math.max(...boxes.map((one) => one.bottom)) + 36)
        let width = Math.min(wide, Math.max(right - left, (bottom - top) * Math.min(ratio, 1.2), narrowest))
        // Low and wide: the first part of it, so it fills the picture. Not when too little would be left.
        if (width / ratio > high) width = Math.max(Math.min(width, high * ratio), Math.min(width, narrowest), width * 0.55)
        const height = Math.min(high, width / ratio)
        const x = right - left > width ? left : Math.min(Math.max(outer.left, (left + right - width) / 2), outer.right - width)
        const y = bottom - top > height ? top : Math.min(Math.max(outer.top, (top + bottom - height) / 2), outer.bottom - height)
        return { x, y, width, height }
      }

      let clip = cut(inside(element))
      // A card that almost fills the picture would leave a thin band around it, so then the picture is taken inside the card.
      const NEAR = 30
      for (let step = 0; clip && step < 3; step++) {
        const { x, y, width, height } = clip
        const card = all.find((one) => {
          if (!isBox(one)) return false
          const { left, right, top, bottom } = one.getBoundingClientRect()
          const near = [left - x, x + width - right].filter((gap) => gap > 0 && gap < NEAR).length + [top - y, y + height - bottom].filter((gap) => gap > 0 && gap < NEAR).length
          return near > 0 && (right - left) * (bottom - top) > width * height * 0.5 && right - left > 300 && bottom - top > 120
        })
        if (!card) break
        const next = cut(inside(card))
        if (!next) break
        clip = next
      }
      if (!clip) return null
      const y = Math.max(0, clip.y)
      return { x: Math.max(0, clip.x), y, width: clip.width, height: Math.min(clip.height, innerHeight - y) }
    },
    { ratio: RATIO, narrowest: NARROWEST },
  )
}

/** The real pictures in a readme. Badges and logos are too small or too flat. */
const findReadmePictures = (page) =>
  page.evaluate(async () => {
    const pictures = [...document.querySelectorAll('article img, .markdown-body img, [itemprop=text] img, .detail-tab-readme-content img, .screenshot-item img')].slice(0, 40)
    for (const one of pictures) one.loading = 'eager'
    await Promise.race([Promise.all(pictures.map((one) => one.decode().catch(() => {}))), new Promise((resolve) => setTimeout(resolve, 8000))])
    return [
      ...new Set(
        pictures
          .filter(({ naturalWidth, naturalHeight, src, alt }) => naturalWidth >= 300 && naturalHeight >= 200 && naturalWidth / naturalHeight < 3.2 && !/badge|shields|logo|sponsor|contributor|banner|star-history|contrib\.rocks/i.test(`${src} ${alt}`))
          .map(({ currentSrc }) => currentSrc),
      ),
    ]
  })

/** The same thing again, such as when every page shows one picture on top. */
async function isTwice(picture, taken) {
  const small = (one) => sharp(one).greyscale().resize(24, 16, { fit: 'fill' }).raw().toBuffer()
  const pixels = await small(picture)
  for (const other of taken) {
    const others = await small(other.picture)
    if (pixels.reduce((sum, value, i) => sum + Math.abs(value - others[i]), 0) / pixels.length < 2.5) return true
  }
  return false
}

/** Nearly one flat colour, so there is nothing to see. */
async function isEmpty(picture) {
  const { channels } = await sharp(picture).flatten({ background: '#fff' }).stats()
  return channels.every(({ stdev }) => stdev < 5)
}

const shoot = async (page, clip) => (clip && clip.width >= 240 && clip.height >= 90 ? page.screenshot({ clip }) : null)

const isReadme = (url) => /(^|\.)(github\.com|gitlab\.com|pub\.dev)$/.test(new URL(url).host)
const topOfPage = { x: 0, y: 0, width: VIEW.width, height: Math.round(VIEW.width / RATIO) }

async function takeReadme(page) {
  const taken = []
  for (const src of (await findReadmePictures(page)).slice(0, 8)) {
    if (taken.length === MOST) break
    const answer = await page.request.get(src, { timeout: 15_000 }).catch(() => null)
    if (!answer?.ok()) continue
    const picture = await sharp(await answer.body()).flatten({ background: '#fff' }).resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).png().toBuffer().catch(() => null)
    if (picture && !(await isEmpty(picture)) && !(await isTwice(picture, taken))) taken.push({ how: 'readme', picture })
  }
  if (taken.length === 0) throw new Error('no picture in the readme')
  return taken
}

/** Storybook has every example on a page of its own. Its list says where. */
async function getStories(page, kinds) {
  const home = new URL(page.url())
  const folder = new URL('./', home).href
  const answer = await page.request.get(`${folder}index.json`, { timeout: 8000 }).catch(() => null)
  const list = answer?.ok() ? await answer.json().catch(() => null) : null
  const entries = list?.entries ?? {}
  const stories = Object.values(entries).filter(({ type }) => type === 'story')
  return kinds.flatMap((words) => {
    const story = words.map((word) => stories.find(({ title }) => plain(title.split('/').at(-1)).replace(/s$/, '') === word.replace(/s$/, ''))).find(Boolean)
    return story ? [`${folder}iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story`] : []
  })
}

/** Everything that was good, one of each kind. The best one is the cover, but not a calendar when there is something else, because they all look alike. */
async function takeLight(page, { site, role, covers }) {
  await open(page, `https://${site}`)
  const home = page.url()
  if (isReadme(home)) return takeReadme(page)
  const own = covers.flatMap((word) => (SHOWS[word] ?? []).map((one) => [one]))
  const kinds = role === 'foundation' ? [...EVERYDAY, ...own] : own
  const taken = []
  const add = async (url, count, selector) => {
    await open(page, url)
    let examples = selector ? [{ score: GOOD + 4, path: selector }] : await findExamples(page, count)
    if (examples.length === 0) {
      // Some examples load after the page, or only when they come into view.
      await page.mouse.wheel(0, 500)
      await page.waitForTimeout(3000)
      examples = await findExamples(page, count)
    }
    for (const example of examples) {
      if (taken.length >= MOST) return
      const picture = await frame(page, example.path).then((clip) => shoot(page, clip)).catch(() => null)
      if (picture && !(await isEmpty(picture)) && !(await isTwice(picture, taken))) taken.push({ how: 'example', url, picture, ...example })
    }
  }

  const stories = await getStories(page, kinds)
  for (const url of stories.slice(0, PAGES_TO_TRY)) if (taken.length < MOST) await add(url, 1, '#storybook-root').catch(() => {})
  if (stories.length === 0) {
    const pages = await getComponentPages(page, kinds.flat()).catch(() => [])
    const kindOf = (url) => kinds.findIndex((words) => findPages([{ url, text: '' }], words).length > 0)
    // One page of each kind first. The others are only for when those have nothing to show.
    const firsts = pages.filter((url, i) => kindOf(url) < 0 || pages.findIndex((one) => kindOf(one) === kindOf(url)) === i)
    const order = [...firsts, ...pages.filter((url) => !firsts.includes(url))].slice(0, PAGES_TO_TRY)
    const weak = []
    for (const url of order) {
      if (taken.length >= MOST) break
      await add(url, 1).catch(() => {})
      // The next page can have something better.
      if (taken.at(-1)?.url === url && taken.at(-1).score < GOOD) weak.push(taken.pop())
    }
    // Without enough pages of its own, a small library often shows its examples on the only page it has.
    if (taken.length === 0 && weak.length === 0) await add(home, MOST).catch(() => {})
    taken.push(...weak.sort((a, b) => b.score - a.score).slice(0, taken.length === 0 ? 2 : 0))
  }
  if (taken.length > 0) {
    const place = ({ score, url }) => score - (/calendar|date/i.test(url) && role === 'foundation' ? 20 : 0)
    return taken.sort((a, b) => place(b) - place(a))
  }
  await open(page, home)
  return [{ how: 'home page', url: home, picture: await page.screenshot({ clip: topOfPage }) }]
}

/** The same place in dark. Null when the site does not change, or the example is not there. */
async function takeDark(page, { how, url, path, picture: light }) {
  if (how === 'readme') return null
  await open(page, url)
  const picture = how === 'example' ? await shoot(page, await frame(page, path)) : await page.screenshot({ clip: topOfPage })
  if (!picture || (await isEmpty(picture))) return null
  const brightness = async (one) => (await sharp(one).greyscale().stats()).channels[0].mean
  return (await brightness(light)) - (await brightness(picture)) > 40 ? picture : null
}

const save = (picture, name) => sharp(picture).resize(1080, 720, { fit: 'inside' }).webp({ lossless: true }).toFile(new URL(`${name}.webp`, OUT).pathname)

const { libraries } = JSON.parse(await readFile(new URL('../db/catalog.json', import.meta.url), 'utf8'))
const wanted = process.argv.slice(2)
await mkdir(OUT, { recursive: true })
const there = new Set(await readdir(OUT))
const queue = libraries.filter(({ id }) => (wanted.length > 0 ? wanted.includes(id) : !there.has(`${id}-1.webp`)))
/** What every run found, so the review has all of them. */
const LOG = new URL('found.json', OUT)
const results = JSON.parse(await readFile(LOG, 'utf8').catch(() => '{}'))

async function openContext(browser, theme) {
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 2, colorScheme: theme, reducedMotion: 'reduce' })
  await context.addInitScript((value) => {
    try {
      for (const key of ['theme', 'color-theme', 'color-scheme', 'nuxt-color-mode', 'vitepress-theme-appearance', 'starlight-theme', 'chakra-ui-color-mode', 'mui-mode', 'mode-watcher-mode']) localStorage.setItem(key, value)
    } catch {
      // Some frames may not store anything.
    }
  }, theme)
  return context
}

async function take(contexts, library) {
  const [light, dark] = await Promise.all(contexts.map((context) => context.newPage()))
  const close = () => Promise.all([light.close(), dark.close()]).catch(() => {})
  // Closing the pages makes whatever still waits for them stop.
  const timer = setTimeout(close, MOST_TIME)
  const { id } = library
  try {
    const found = []
    for (const one of await takeLight(light, library)) if (!(await isEmpty(one.picture))) found.push(one)
    if (found.length === 0) throw new Error('the pictures are empty')
    for (const part of [1, 2, 3]) for (const theme of ['', '-dark']) await rm(new URL(`${id}-${part}${theme}.webp`, OUT), { force: true })
    for (const [i, one] of found.entries()) await save(one.picture, `${id}-${i + 1}`)
    results[id] = { how: found[0].how, parts: found.map(({ url, score }) => ({ url, score, dark: false })) }
    for (const [i, one] of found.entries()) {
      const night = await takeDark(dark, one).catch(() => null)
      if (night) await save(night, `${id}-${i + 1}-dark`)
      results[id].parts[i].dark = Boolean(night)
    }
  } catch (error) {
    results[id] ??= { how: 'none', parts: [], why: error.message.split('\n')[0] }
  } finally {
    clearTimeout(timer)
    await close()
  }
}

const total = queue.length
async function work() {
  while (queue.length > 0) {
    const browser = await chromium.launch()
    const contexts = await Promise.all(['light', 'dark'].map((theme) => openContext(browser, theme)))
    for (let left = PER_BROWSER; left > 0 && queue.length > 0 && browser.isConnected(); left--) {
      const library = queue.shift()
      await take(contexts, library).catch((error) => (results[library.id] = { how: 'none', parts: [], why: error.message.split('\n')[0] }))
      // Writing it at once keeps what is done when the run stops halfway.
      writeFileSync(LOG, JSON.stringify(results))
    }
    await browser.close().catch(() => {})
    console.log(`${total - queue.length} of ${total}`)
  }
}
await Promise.all(Array.from({ length: Math.min(AT_ONCE, total) }, work))

/** The ones most likely to be wrong come first. */
const ORDER = ['home page', 'readme', 'example']
const text = (value) => value.replace(/[&<>"]/g, (one) => `&#${one.charCodeAt(0)};`)
const listed = libraries.flatMap((library) => (results[library.id] ? [{ library, ...results[library.id] }] : []))
const taken = listed.filter(({ how }) => how !== 'none').sort((a, b) => ORDER.indexOf(a.how) - ORDER.indexOf(b.how))
const missing = listed.filter(({ how }) => how === 'none')
await writeFile(
  new URL('review.html', OUT),
  `<!doctype html><meta charset="utf-8"><title>Review pictures</title><style>body{font:14px system-ui;margin:24px;background:#eee}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(560px,1fr));gap:20px}img{width:32%;aspect-ratio:3/2;object-fit:contain;background:#ccc}</style>
<h1>${taken.length} libraries with pictures, ${missing.length} without</h1><main>${taken
    .map(
      ({ library: { id, name, site, style }, how, parts }) =>
        `<div><b>${text(name)}</b> (${id}), ${how}, <a href="https://${text(site)}">site</a><br>${['', '-dark'].map((theme) => parts.map(({ dark }, i) => (theme && !dark ? '' : `<img loading="lazy" src="${id}-${i + 1}${theme}.webp" alt=""> `)).join('')).join('<br>')}<br>${text(style)}</div>`,
    )
    .join('')}</main><h2>Without</h2><ul>${missing.map(({ library: { id }, why }) => `<li>${id}: ${text(why)}</li>`).join('')}</ul>`,
)
for (const how of [...ORDER, 'none']) console.log(`${how}: ${listed.filter((one) => one.how === how).length}`)
