/* Takes the pictures of the UI libraries again, from each library's own site, in light and dark.
   Playwright is not a dependency of this project. To run it:

     pnpm dlx playwright install chromium-headless-shell
     pnpm add -D playwright
     node scripts/library-pictures.mjs            all of them
     node scripts/library-pictures.mjs magic arc  only these

   Each library has three parts, in the order of `parts` in lib/libraries.ts. The first one is its cover.
   A box is left, top, right, bottom on a page of 1280 by 1200. Look at the result: a box is wrong when a site has moved things.
   The files go in pictures/. Send them with: pnpm pictures:push */
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import sharp from 'sharp'

const OUT = new URL('../pictures/', import.meta.url)
const WIDTH = 1080
const HEIGHT = 720

/** Leaves only the opened list, not the code sample it covers. */
const hideBelow = (page, y) =>
  page.evaluate((top) => {
    for (const element of document.querySelectorAll('main *')) {
      if (element.getBoundingClientRect().top >= top) element.style.visibility = 'hidden'
    }
  }, y)

/** daisyUI's examples are further down, so they are found by their place on the page. */
const example = (nth) => async (page) => {
  const box = page.locator('.preview').nth(nth)
  await box.evaluate((element) => {
    element.scrollIntoView({ block: 'center' })
    element.style.border = '0'
    for (let e = element; e; e = e.parentElement) e.style.backgroundImage = 'none'
  })
  await page.waitForTimeout(400)
  const { x, y, width, height } = await box.boundingBox()
  return [x + 2, y + 2, x + width - 2, y + height - 2]
}

/** One element, with room around it, or less than all of it when the room is negative. For pages where the examples are further down. */
const around = (selector, room) => async (page) => {
  const box = page.locator(selector).first()
  await box.evaluate((element) => element.scrollIntoView({ block: 'center' }))
  await page.waitForTimeout(400)
  const { x, y, width, height } = await box.boundingBox()
  return [x - room, y - room, x + width + room, y + height + room]
}

/** Fills the picture with the card in the middle of the box, so its edge and round corners do not show as a frame inside the frame.
    A card that is taller than the picture is shown from the top, or whole with its own colour at the sides. */
const inside = (box, whole = false) => async (page) => {
  const card = await page.evaluate(([left, top, right, bottom]) => {
    const found = document
      .elementsFromPoint((left + right) / 2, (top + bottom) / 2)
      .map((element) => ({ style: getComputedStyle(element), at: element.getBoundingClientRect() }))
      .filter(({ style, at }) => parseFloat(style.borderTopLeftRadius) > 3 && at.left >= left && at.right <= right && at.width > (right - left) / 3 && at.height > (bottom - top) / 3)
      .at(-1)
    // How far in a round corner no longer cuts the picture.
    return found && { x: found.at.x, y: found.at.y, width: found.at.width, height: found.at.height, edge: parseFloat(found.style.borderTopLeftRadius) * 0.3 + parseFloat(found.style.borderTopWidth) + 1 }
  }, box)
  if (!card) throw new Error('There is no card in this box')
  const [x, y, width] = [card.x + card.edge, card.y + card.edge, card.width - 2 * card.edge]
  return [x, y, x + width, y + Math.min(card.height - 2 * card.edge, whole ? Infinity : (width * HEIGHT) / WIDTH)]
}

const PARTS = {
  'material-ui': [
    ['https://mui.com/material-ui/react-card/', inside([482, 812, 857, 1062])],
    ['https://mui.com/x/react-date-pickers/date-calendar/', [450, 440, 900, 740]],
    ['https://mui.com/material-ui/react-stepper/', around('[id^="demo-"]', -8)],
  ],
  'radix-primitives': [
    ['https://www.radix-ui.com/primitives/docs/components/tabs', [423, 316, 1083, 756]],
    ['https://www.radix-ui.com/primitives/docs/components/accordion', [483, 294, 1023, 654]],
    ['https://www.radix-ui.com/primitives/docs/components/form', [483, 294, 1023, 654]],
  ],
  'headless-ui': [
    ['https://headlessui.com/react/listbox', [408, 321, 888, 641]],
    ['https://headlessui.com/react/menu', [408, 321, 888, 641]],
    ['https://headlessui.com/react/radio-group', [388, 315, 892, 651]],
  ],
  'ant-design': [
    ['https://ant.design/components/table', around('#table-demo-basic .ant-table-wrapper', 12)],
    ['https://ant.design/components/calendar', [330, 570, 1110, 1090]],
    ['https://ant.design/components/steps', [330, 540, 1104, 850]],
  ],
  bootstrap: [
    ['https://getbootstrap.com/docs/5.3/components/alerts/', [272, 526, 1020, 1126]],
    ['https://getbootstrap.com/docs/5.3/components/card/', [270, 694, 582, 1084]],
    ['https://getbootstrap.com/docs/5.3/components/list-group/', around('.bd-example .list-group:has(.active)', 16)],
  ],
  magic: [
    ['https://magicui.design/docs/components/marquee', [300, 419, 900, 819]],
    ['https://magicui.design/docs/components/terminal', inside([330, 440, 870, 820])],
    ['https://magicui.design/docs/components/bento-grid', [293, 465, 893, 865]],
  ],
  evil: [
    ['https://evilcharts.com/docs/recharts/area-chart/static', [304, 277, 933, 630]],
    ['https://evilcharts.com/docs/recharts/bar-chart/static', [304, 277, 933, 630]],
    ['https://evilcharts.com/docs/recharts/radar-chart/static', [304, 304, 933, 650]],
  ],
  affect: [
    ['https://www.affectui.com/components/comment-thread', inside([507, 368, 1019, 811])],
    ['https://www.affectui.com/components/notification-stack', [510, 420, 1020, 760]],
    ['https://www.affectui.com/components/tool-call-card', [510, 420, 1020, 760]],
  ],
  base: [
    [
      'https://base-ui.com/react/components/select',
      [540, 235, 850, 445],
      async (page) => {
        await hideBelow(page, 335)
        await page.locator('main [role=combobox]').first().click()
      },
    ],
    ['https://base-ui.com/react/components/slider', [533, 224, 891, 339]],
    ['https://base-ui.com/react/components/number-field', [576, 224, 843, 339]],
  ],
  daisy: [
    ['https://daisyui.com/components/button/', example(3)],
    ['https://daisyui.com/components/card/', example(0)],
    ['https://daisyui.com/components/stat/', example(1)],
  ],
  heroui: [
    ['https://heroui.com/en/docs/react/components/calendar', [496, 288, 821, 592]],
    ['https://heroui.com/en/docs/react/components/card', [427, 299, 885, 539]],
    ['https://heroui.com/en/docs/react/components/button', [523, 352, 789, 485]],
  ],
  mantine: [
    ['https://mantine.dev/core/stepper/', [283, 555, 949, 773]],
    ['https://mantine.dev/dates/date-picker/', [455, 560, 770, 850]],
    ['https://mantine.dev/core/button/', [290, 572, 955, 865]],
  ],
  shadcn: [
    ['https://ui.shadcn.com/docs/components/chart', inside([315, 357, 965, 795]), (page) => page.waitForTimeout(3000)],
    ['https://ui.shadcn.com/docs/components/calendar', inside([512, 331, 768, 640], true)],
    ['https://ui.shadcn.com/docs/components/card', inside([421, 307, 853, 707])],
  ],
  board: [
    ['https://www.boardui.com/components/revenue-chart-card', inside([341, 427, 960, 795])],
    ['https://www.boardui.com/components/data-table', [345, 375, 955, 780]],
    ['https://www.boardui.com/components/date-calendar', inside([470, 310, 825, 690], true)],
  ],
  arc: [
    ['https://uiarc.dev/components/bar-chart', inside([370, 500, 905, 905], true)],
    ['https://uiarc.dev/components/calendar', inside([420, 450, 850, 875], true)],
    ['https://uiarc.dev/components/button', [427, 587, 853, 800]],
  ],
  beui: [
    ['https://beui.dev/components/blocks/dynamic-island', [470, 320, 790, 560], (page) => page.getByRole('button', { name: 'Music' }).first().click()],
    ['https://beui.dev/components/motion/bouncy-accordion', [420, 295, 840, 735]],
    ['https://beui.dev/charts/donut-chart', [325, 299, 955, 587]],
  ],
  kobra: [
    [
      'https://kobra.systems/components/input-otp',
      [320, 420, 780, 580],
      async (page) => {
        await page.mouse.click(480, 500)
        await page.keyboard.type('4829')
      },
    ],
    ['https://kobra.systems/components/carousel', [305, 350, 795, 695]],
    ['https://kobra.systems/components/video', [325, 381, 685, 621]],
  ],
  aria: [
    ['https://react-aria.adobe.com/ColorArea', [425, 355, 695, 610]],
    [
      'https://react-aria.adobe.com/Select',
      [400, 400, 730, 640],
      async (page) => {
        await hideBelow(page, 480)
        await page
          .getByRole('button', { name: /Select an item/ })
          .first()
          .click()
      },
    ],
    ['https://react-aria.adobe.com/Calendar', [395, 320, 725, 603]],
  ],
}

/** The button that says no on the sites that ask about cookies. */
const COOKIES = { affect: 'Decline', board: 'Decline', kobra: 'Only essential', material: 'Essential only' }

/** Every picture gets the same shape. What is missing at the sides takes the colour of the corner. */
async function save(shot, name) {
  const corner = await sharp(shot).extract({ left: 4, top: 4, width: 1, height: 1 }).removeAlpha().raw().toBuffer()
  const [r, g, b] = corner
  await sharp(shot)
    .resize(WIDTH, HEIGHT, { fit: 'contain', background: { r, g, b } })
    .webp({ quality: 80 })
    .toFile(new URL(`${name}.webp`, OUT).pathname)
}

async function take(context, { name, url, box, act }) {
  const page = await context.newPage()
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 30_000 })
    await page.waitForTimeout(2500)
    const refuse = COOKIES[name.split('-')[0]]
    const button = page.getByRole('button', { name: refuse, exact: true }).first()
    // Pages share their cookies, so the question can leave when another page answers it.
    if (refuse) await button.click({ timeout: 4000 }).catch(() => {})
    const [left, top, right, bottom] = typeof box === 'function' ? await box(page) : box
    await act?.(page)
    await page.waitForTimeout(1000)
    await save(await page.screenshot({ clip: { x: left, y: top, width: right - left, height: bottom - top } }), name)
  } catch (error) {
    console.error(`${name}: ${error.message.split('\n')[0]}`)
    process.exitCode = 1
  } finally {
    await page.close()
  }
}

const wanted = process.argv.slice(2)
const jobs = Object.entries(PARTS)
  .filter(([id]) => wanted.length === 0 || wanted.includes(id))
  .flatMap(([id, parts]) => parts.map(([url, box, act], i) => ({ name: `${id}-${i + 1}`, url, box, act })))

await mkdir(OUT, { recursive: true })
const browser = await chromium.launch()
await Promise.all(
  ['light', 'dark'].map(async (theme) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 1200 }, deviceScaleFactor: 3, colorScheme: theme })
    await context.addInitScript((value) => {
      for (const key of ['theme', 'mantine-color-scheme-value', 'boardui:theme', 'mui-mode']) localStorage.setItem(key, value)
    }, theme)
    const queue = jobs.map((job) => (theme === 'dark' ? { ...job, name: `${job.name}-dark` } : job))
    await Promise.all(
      Array.from({ length: 5 }, async () => {
        for (let job = queue.shift(); job; job = queue.shift()) await take(context, job)
      }),
    )
  }),
)
await browser.close()
