export type Library = {
  id: string
  name: string
  /** What it is best at, in a few words. */
  fit: string
  needs: readonly string[]
  /** Only when its needs do not say it: one that needs React is for react, and the others are for html. */
  frameworks?: readonly string[]
  /** The short price comes first, before the comma. */
  price: string
  install: string
  /** When to pick something else. */
  skip: string
  /** How an agent can tell the install worked. */
  check: string
  site: string
  /** What its pictures show, in order. The first one is the cover. Taken by scripts/library-pictures.mjs. */
  parts: readonly [string, string, string]
  /** Where each of the parts lives on the library's own site, in the same order. */
  pages: readonly [string, string, string]
}

export const LIBRARIES = [
  {
    id: 'magic',
    name: 'Magic UI',
    fit: 'Animated sections for landing pages',
    needs: ['React', 'Tailwind CSS', 'Motion'],
    price: '150+ free, Pro templates',
    install: 'npx shadcn@latest add @magicui/marquee',
    skip: 'Dense admin screens',
    check: 'The marquee scrolls and stops for reduced motion',
    site: 'magicui.design',
    parts: ['Marquee', 'Terminal', 'Bento grid'],
    pages: [
      'https://magicui.design/docs/components/marquee',
      'https://magicui.design/docs/components/terminal',
      'https://magicui.design/docs/components/bento-grid',
    ],
  },
  {
    id: 'evil',
    name: 'EvilCharts',
    fit: 'Animated charts for shadcn/ui',
    needs: ['React', 'shadcn/ui', 'Recharts or ECharts'],
    price: 'Free, open source',
    install: 'npx shadcn@latest add @evilcharts/recharts-area-chart',
    skip: 'Projects without shadcn/ui',
    check: 'The chart draws with your own rows',
    site: 'evilcharts.com',
    parts: ['Area chart', 'Bar chart', 'Radar chart'],
    pages: [
      'https://evilcharts.com/docs/recharts/area-chart/static',
      'https://evilcharts.com/docs/recharts/bar-chart/static',
      'https://evilcharts.com/docs/recharts/radar-chart/static',
    ],
  },
  {
    id: 'affect',
    name: 'affectUI',
    fit: 'Chat and agent screens for AI products',
    needs: ['React 19'],
    price: '75 free, 263 in Pro',
    install: 'npx shadcn@latest add https://www.affectui.com/r/comment-thread.json',
    skip: 'Marketing pages',
    check: 'The thread renders and a reply opens',
    site: 'affectui.com',
    parts: ['Comment thread', 'Notifications', 'Tool calls'],
    pages: [
      'https://www.affectui.com/components/comment-thread',
      'https://www.affectui.com/components/notification-stack',
      'https://www.affectui.com/components/tool-call-card',
    ],
  },
  {
    id: 'base',
    name: 'Base UI',
    fit: 'Accessible parts with no styling',
    needs: ['React'],
    price: 'Free, MIT',
    install: 'npm i @base-ui/react',
    skip: 'Teams that want a finished look',
    check: 'Popups open above the page',
    site: 'base-ui.com',
    parts: ['Select', 'Slider', 'Number field'],
    pages: [
      'https://base-ui.com/react/components/select',
      'https://base-ui.com/react/components/slider',
      'https://base-ui.com/react/components/number-field',
    ],
  },
  {
    id: 'daisy',
    name: 'daisyUI',
    fit: 'Styled classes, no React needed',
    needs: ['Tailwind CSS 4'],
    price: 'Free, MIT',
    install: 'npm i -D daisyui@latest',
    skip: 'Complex widgets with keyboard logic',
    check: 'A btn class renders as a styled button',
    site: 'daisyui.com',
    parts: ['Button', 'Card', 'Stat'],
    pages: [
      'https://daisyui.com/components/button/',
      'https://daisyui.com/components/card/',
      'https://daisyui.com/components/stat/',
    ],
  },
  {
    id: 'heroui',
    name: 'HeroUI',
    fit: 'One look for web and React Native',
    needs: ['React 19', 'Tailwind CSS 4'],
    price: 'Free, Apache 2.0',
    install: 'npm i @heroui/react @heroui/styles',
    skip: 'Projects on Tailwind CSS 3',
    check: 'The styles import sits after Tailwind',
    site: 'heroui.com',
    parts: ['Calendar', 'Card', 'Button'],
    pages: [
      'https://heroui.com/en/docs/react/components/calendar',
      'https://heroui.com/en/docs/react/components/card',
      'https://heroui.com/en/docs/react/components/button',
    ],
  },
  {
    id: 'mantine',
    name: 'Mantine',
    fit: 'Forms, tables and admin tools',
    needs: ['React'],
    price: 'Free, MIT',
    install: 'npm i @mantine/core @mantine/hooks',
    skip: 'Projects built around Tailwind CSS',
    check: 'MantineProvider wraps the app',
    site: 'mantine.dev',
    parts: ['Stepper', 'Date picker', 'Button'],
    pages: [
      'https://mantine.dev/core/stepper/',
      'https://mantine.dev/dates/date-picker/',
      'https://mantine.dev/core/button/',
    ],
  },
  {
    id: 'shadcn',
    name: 'shadcn/ui',
    fit: 'A design system you own as code',
    needs: ['React', 'Tailwind CSS'],
    price: 'Free, MIT',
    install: 'npx shadcn@latest init',
    skip: 'Projects without Tailwind CSS',
    check: 'components.json exists',
    site: 'ui.shadcn.com',
    parts: ['Chart', 'Calendar', 'Card'],
    pages: [
      'https://ui.shadcn.com/docs/components/chart',
      'https://ui.shadcn.com/docs/components/calendar',
      'https://ui.shadcn.com/docs/components/card',
    ],
  },
  {
    id: 'board',
    name: 'BoardUI',
    fit: 'Dashboards with ready cards',
    needs: ['React', 'Tailwind CSS 4'],
    price: 'Free parts, Pro charts',
    install: 'npx boardui@latest init --yes',
    skip: 'Marketing pages',
    check: 'Theme tokens load in globals.css',
    site: 'boardui.com',
    parts: ['Revenue chart', 'Data table', 'Calendar'],
    pages: [
      'https://www.boardui.com/components/revenue-chart-card',
      'https://www.boardui.com/components/data-table',
      'https://www.boardui.com/components/date-calendar',
    ],
  },
  {
    id: 'arc',
    name: 'Arc',
    fit: 'Animated product UI',
    needs: ['React', 'shadcn CLI'],
    price: '138 free, Pro for the rest',
    install: 'npx shadcn@latest add @uiarc/bar-chart',
    skip: 'Projects without React',
    check: 'The foundation tokens are imported',
    site: 'uiarc.dev',
    parts: ['Bar chart', 'Calendar', 'Button'],
    pages: [
      'https://uiarc.dev/components/bar-chart',
      'https://uiarc.dev/components/calendar',
      'https://uiarc.dev/components/button',
    ],
  },
  {
    id: 'beui',
    name: 'beUI',
    fit: 'Animated parts for web and mobile',
    needs: ['React', 'Tailwind CSS 4', 'Motion'],
    price: 'Free, open source',
    install: 'npx shadcn@latest add @beui/dynamic-island',
    skip: 'Pages that must stay still',
    check: 'Motion stops for reduced motion',
    site: 'beui.dev',
    parts: ['Dynamic island', 'Accordion', 'Donut chart'],
    pages: [
      'https://beui.dev/components/blocks/dynamic-island',
      'https://beui.dev/components/motion/bouncy-accordion',
      'https://beui.dev/charts/donut-chart',
    ],
  },
  {
    id: 'kobra',
    name: 'Kobra',
    fit: 'Motion and sound for shadcn/ui',
    needs: ['React 19', 'Tailwind CSS 4'],
    price: '11 free, licence for the rest',
    install: 'npx shadcn@latest add @kobra/input-otp',
    skip: 'Projects on React 18',
    check: 'The registry is in components.json',
    site: 'kobra.systems',
    parts: ['Code input', 'Carousel', 'Video player'],
    pages: [
      'https://kobra.systems/components/input-otp',
      'https://kobra.systems/components/carousel',
      'https://kobra.systems/components/video',
    ],
  },
  {
    id: 'aria',
    name: 'React Aria',
    fit: 'Accessible behaviour, your own styles',
    needs: ['React'],
    price: 'Free, Apache 2.0',
    install: 'npm i react-aria-components',
    skip: 'Teams that want a finished look',
    check: 'Every control works from the keyboard',
    site: 'react-aria.adobe.com',
    parts: ['Color area', 'Select', 'Calendar'],
    pages: [
      'https://react-aria.adobe.com/ColorArea',
      'https://react-aria.adobe.com/Select',
      'https://react-aria.adobe.com/Calendar',
    ],
  },
  {
    id: 'material-ui',
    name: 'Material UI',
    fit: 'Largest React set, Material Design look',
    needs: ['React', 'Emotion'],
    price: 'Free core, paid MUI X parts',
    install: 'npm install @mui/material @emotion/react @emotion/styled',
    skip: 'Brands that must not look like Google',
    check: 'A contained Button is filled blue and ripples on click',
    site: 'mui.com/material-ui',
    parts: ['Card', 'Calendar', 'Stepper'],
    pages: [
      'https://mui.com/material-ui/react-card/',
      'https://mui.com/x/react-date-pickers/date-calendar/',
      'https://mui.com/material-ui/react-stepper/',
    ],
  },
  {
    id: 'radix-primitives',
    name: 'Radix Primitives',
    fit: 'Unstyled dialogs, menus and popovers for your own design',
    needs: ['React'],
    price: 'Free, MIT',
    install: 'npm install radix-ui@latest',
    skip: 'Teams that want a finished look',
    check: 'Dialog traps focus, closes on Escape and has no styles',
    site: 'radix-ui.com/primitives',
    parts: ['Tabs', 'Accordion', 'Form'],
    pages: [
      'https://www.radix-ui.com/primitives/docs/components/tabs',
      'https://www.radix-ui.com/primitives/docs/components/accordion',
      'https://www.radix-ui.com/primitives/docs/components/form',
    ],
  },
  {
    id: 'headless-ui',
    name: 'Headless UI',
    fit: 'Small unstyled set from the makers of Tailwind CSS',
    needs: ['React or Vue', 'The package for your framework'],
    frameworks: ['react', 'vue'],
    price: 'Free, MIT',
    install: 'npm install @headlessui/react',
    skip: 'Date pickers, sliders or toasts, it has none',
    check: 'A Menu opens, moves with arrow keys and has no styles',
    site: 'headlessui.com',
    parts: ['Listbox', 'Menu', 'Radio group'],
    pages: [
      'https://headlessui.com/react/listbox',
      'https://headlessui.com/react/menu',
      'https://headlessui.com/react/radio-group',
    ],
  },
  {
    id: 'ant-design',
    name: 'Ant Design',
    fit: 'Dense enterprise admin screens with tables and forms',
    needs: ['React'],
    price: 'Free, MIT',
    install: 'npm install antd',
    skip: 'Playful sites or a design far from its own',
    check: 'A primary Button is blue and a DatePicker opens a calendar',
    site: 'ant.design',
    parts: ['Table', 'Calendar', 'Steps'],
    pages: [
      'https://ant.design/components/table',
      'https://ant.design/components/calendar',
      'https://ant.design/components/steps',
    ],
  },
  {
    id: 'bootstrap',
    name: 'Bootstrap',
    fit: 'The familiar all-round CSS and JS framework',
    needs: ['Any website'],
    price: 'Free, MIT',
    install: 'npm install bootstrap@5.3.9',
    skip: 'Sites that must not look like Bootstrap',
    check: 'A btn btn-primary button is solid blue with rounded corners',
    site: 'getbootstrap.com',
    parts: ['Alerts', 'Card', 'List group'],
    pages: [
      'https://getbootstrap.com/docs/5.3/components/alerts/',
      'https://getbootstrap.com/docs/5.3/components/card/',
      'https://getbootstrap.com/docs/5.3/components/list-group/',
    ],
  },
] as const satisfies readonly Library[]

export type LibraryId = (typeof LIBRARIES)[number]['id']

const byId = new Map<LibraryId, Library>(LIBRARIES.map(library => [library.id, library]))

export function getLibrary(id: LibraryId): Library {
  const library = byId.get(id)
  if (!library) throw new Error(`Unknown library: ${id}`)
  return library
}

/** What the front page copies: the whole library as text, so an agent can choose without opening anything. */
export const libraryPrompt = () => `Pick the UI library that fits this project, then install it.

1. Read the project first: its framework, its styling and any UI library it already uses. If one is in place, tell me before you add another.
2. Choose one library from the list below. Its needs must match the project, and what I am building must not be under "Skip it for". If the project is not a React website, choose from https://findui.dev/api/catalog?framework=ID instead. The ids, such as vue, svelte or flutter, are at https://findui.dev/api/catalog.
3. Tell me which one you picked and why in two sentences, and what it costs. Wait for my yes.
4. Install it. Check its website for the setup steps, because the commands below are only a start.
5. Confirm it works with the "Works when" line.

${LIBRARIES.map(
  ({ name, fit, needs, price, skip, install, check, site }) => `## ${name}
Good at: ${fit}
Needs: ${needs.join(', ')}
Price: ${price}
Skip it for: ${skip}
Install: ${install}
Works when: ${check}
Website: https://${site}`,
).join('\n\n')}
`
