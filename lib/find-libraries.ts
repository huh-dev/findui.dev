import type { LibraryId } from '@/lib/libraries'

type Match = {
  label: string
  /** How it reads after "I am building". Left out where the library page already asks for it another way. */
  say?: string
  words: readonly string[]
  libraries: readonly LibraryId[]
}

/** What people build, the words that point at it, and the libraries to show for it, best first. */
export const MATCHES: readonly Match[] = [
  { label: 'Charts', say: 'charts', words: ['chart', 'graph', 'analytics', 'data'], libraries: ['evil', 'board', 'mantine'] },
  { label: 'Dashboards', say: 'a dashboard', words: ['dashboard', 'kpi', 'metrics', 'finance'], libraries: ['board', 'evil', 'mantine'] },
  {
    label: 'Chat and AI products',
    say: 'an AI product',
    words: ['chat', 'chatbot', 'ai', 'assistant', 'message', 'conversation'],
    libraries: ['affect', 'shadcn', 'arc'],
  },
  {
    label: 'Accessible parts, your own look',
    say: 'accessible parts',
    words: ['accessible', 'accessibility', 'unstyled', 'headless', 'primitives'],
    libraries: ['base', 'aria', 'shadcn', 'radix-primitives', 'headless-ui'],
  },
  { label: 'No React', words: ['html', 'vue', 'svelte', 'php', 'laravel', 'without', 'class'], libraries: ['daisy', 'bootstrap'] },
  {
    label: 'Web and mobile',
    say: 'a web and mobile app',
    words: ['mobile', 'iphone', 'android', 'native', 'ios'],
    libraries: ['heroui', 'beui', 'aria'],
  },
  {
    label: 'Admin tools, tables and forms',
    say: 'an admin tool',
    words: ['admin', 'internal', 'table', 'form', 'crm', 'backoffice', 'settings'],
    libraries: ['mantine', 'board', 'shadcn', 'ant-design', 'material-ui'],
  },
  {
    label: 'Landing pages',
    say: 'a landing page',
    words: ['landing', 'marketing', 'animated', 'animation', 'hero', 'launch', 'website', 'homepage', 'pricing'],
    libraries: ['magic', 'arc', 'kobra'],
  },
  {
    label: 'Your own design system',
    say: 'a design system',
    words: ['design', 'system', 'shadcn', 'own'],
    libraries: ['shadcn', 'base', 'aria', 'radix-primitives'],
  },
]

/** Short words match whole or in plural, so "form" is not "format". Longer ones match any ending. */
const says = (said: string, word: string) =>
  word.length > 5 ? said.startsWith(word) : said === word || said === `${word}s`

/** The libraries that fit a description, best first. Empty when nothing fits. */
export function findLibraries(description: string): readonly LibraryId[] {
  const said = description.toLowerCase().match(/[a-z0-9]+/g) ?? []
  let best: readonly LibraryId[] = []
  let bestScore = 0
  for (const { words, libraries } of MATCHES) {
    const score = words.filter(word => said.some(w => says(w, word))).length
    if (score > bestScore) {
      best = libraries
      bestScore = score
    }
  }
  return best
}
