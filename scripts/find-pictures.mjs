/* Finds up to three pictures of the libraries in db/catalog.json on their own sites, in light and dark. The page of a library shows
   one large and two small ones, so three different parts are the goal, and a library that does one thing can have one.
   How it finds them is in lib/site-pictures/take.mjs. To run it:

     pnpm exec playwright-core install chromium-headless-shell
     node scripts/find-pictures.mjs                every library without a file in pictures/
     node scripts/find-pictures.mjs vuetify bulma  only these, again

   Open pictures/review.html afterwards and delete the files that are wrong. Then send the rest with: pnpm pictures:push
   The libraries in lib/libraries.ts have hand-picked pictures, which scripts/library-pictures.mjs takes. */
import { writeFileSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { isEmpty, openContext, takeDark, takeLight } from '../lib/site-pictures/take.mjs'

const OUT = new URL('../pictures/', import.meta.url)
/** Each has a browser of its own, because pages in one browser wait for each other's pictures. */
const AT_ONCE = 12
/** A browser that has been open for long gets slow. */
const PER_BROWSER = 25
/** Per library. Some sites never stop loading. */
const MOST_TIME = 150_000

const save = (picture, name) => sharp(picture).resize(1080, 720, { fit: 'inside' }).webp({ lossless: true }).toFile(new URL(`${name}.webp`, OUT).pathname)

const { libraries } = JSON.parse(await readFile(new URL('../db/catalog.json', import.meta.url), 'utf8'))
const wanted = process.argv.slice(2)
await mkdir(OUT, { recursive: true })
const there = new Set(await readdir(OUT))
const queue = libraries.filter(({ id }) => (wanted.length > 0 ? wanted.includes(id) : !there.has(`${id}-1.webp`)))
/** What every run found, so the review has all of them. */
const LOG = new URL('found.json', OUT)
const results = JSON.parse(await readFile(LOG, 'utf8').catch(() => '{}'))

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
