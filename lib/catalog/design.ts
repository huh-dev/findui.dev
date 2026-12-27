import type { LibraryId } from '@/lib/libraries'

export const ROLES = ['foundation', 'addition'] as const
export const FINISHES = ['unstyled', 'neutral', 'finished'] as const
export const RESTYLES = ['easy', 'some', 'hard'] as const
export const MOTIONS = ['none', 'subtle', 'lots'] as const
export const LOOKS = ['minimal', 'soft', 'sharp', 'dense', 'playful', 'colorful', 'bold', 'glossy', 'editorial', 'corporate', 'native'] as const
export const COVERS = ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables', 'charts', 'chat', 'marketing', 'media', 'files', 'effects'] as const

/** What an agent matches with the design people want. prompts/fill-catalog.md explains every word. */
export type Design = {
  /** Whether it can carry a whole product or sits on top of another library. */
  role: (typeof ROLES)[number]
  /** What you see: colors, corners, borders and type, in one line. */
  style: string
  /** Empty only when it is unstyled. */
  looks: readonly (typeof LOOKS)[number][]
  finish: (typeof FINISHES)[number]
  restyle: (typeof RESTYLES)[number]
  motion: (typeof MOTIONS)[number]
  covers: readonly (typeof COVERS)[number][]
}

/** The design of the libraries in lib/libraries.ts. */
export const FEATURED_DESIGN: Record<LibraryId, Design> = {
  magic: {
    role: 'addition',
    style: 'Black and white with thin borders, and gradients or glow on the moving parts',
    looks: ['bold', 'glossy'],
    finish: 'finished',
    restyle: 'easy',
    motion: 'lots',
    covers: ['marketing', 'effects'],
  },
  evil: {
    role: 'addition',
    style: 'Dashed lines, soft fills and patterned bars on a plain background',
    looks: ['minimal'],
    finish: 'finished',
    restyle: 'easy',
    motion: 'subtle',
    covers: ['charts'],
  },
  affect: {
    role: 'foundation',
    style: 'Small type, light grey surfaces, soft corners and quiet shadows',
    looks: ['minimal', 'soft'],
    finish: 'finished',
    restyle: 'some',
    motion: 'subtle',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'chat'],
  },
  base: {
    role: 'foundation',
    style: 'None of its own. The examples are plain black and white with square corners',
    looks: [],
    finish: 'unstyled',
    restyle: 'easy',
    motion: 'none',
    covers: ['basics', 'forms', 'overlays', 'navigation'],
  },
  daisy: {
    role: 'foundation',
    style: 'Bright solid theme colors, small corners and bold labels, with many ready themes',
    looks: ['colorful', 'playful'],
    finish: 'finished',
    restyle: 'easy',
    motion: 'subtle',
    covers: ['basics', 'forms', 'overlays', 'navigation', 'tables', 'chat', 'marketing', 'media'],
  },
  heroui: {
    role: 'foundation',
    style: 'Pill buttons, large rounded white cards on light grey, and a clear blue',
    looks: ['soft', 'minimal'],
    finish: 'finished',
    restyle: 'easy',
    motion: 'subtle',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables'],
  },
  mantine: {
    role: 'foundation',
    style: 'Clear blue, thin borders, small corners and compact controls',
    looks: ['corporate', 'dense'],
    finish: 'finished',
    restyle: 'some',
    motion: 'subtle',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables', 'charts', 'media', 'files'],
  },
  shadcn: {
    role: 'foundation',
    style: 'Black and white, thin borders, small type and medium corners',
    looks: ['minimal'],
    finish: 'neutral',
    restyle: 'easy',
    motion: 'subtle',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables', 'charts', 'media'],
  },
  board: {
    role: 'foundation',
    style: 'Compact light grey cards, small type, and green and blue accents',
    looks: ['dense', 'minimal'],
    finish: 'finished',
    restyle: 'easy',
    motion: 'subtle',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables', 'charts', 'chat', 'files'],
  },
  arc: {
    role: 'foundation',
    style: 'White rounded cards on light grey, small type and one strong blue',
    looks: ['soft', 'minimal'],
    finish: 'finished',
    restyle: 'easy',
    motion: 'lots',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables', 'charts', 'chat', 'marketing', 'media', 'files'],
  },
  beui: {
    role: 'foundation',
    style: 'Light grey rounded surfaces, black pills and springy movement',
    looks: ['soft', 'playful'],
    finish: 'finished',
    restyle: 'easy',
    motion: 'lots',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables', 'charts', 'chat', 'media', 'files', 'effects'],
  },
  kobra: {
    role: 'foundation',
    style: 'Soft grey fields, black pills, large photos and quiet depth',
    looks: ['soft', 'minimal'],
    finish: 'finished',
    restyle: 'easy',
    motion: 'lots',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables', 'charts', 'chat', 'media', 'files'],
  },
  aria: {
    role: 'foundation',
    style: 'None of its own. The examples are light grey with soft corners',
    looks: [],
    finish: 'unstyled',
    restyle: 'easy',
    motion: 'none',
    covers: ['basics', 'forms', 'dates', 'overlays', 'navigation', 'tables', 'files'],
  },
  'material-ui': {
    role: 'foundation',
    style: 'Blue filled buttons, small 4px corners, soft drop shadows, Roboto type and a ripple on every click',
    looks: ['native', 'corporate'],
    finish: 'finished',
    restyle: 'some',
    motion: 'subtle',
    covers: ['basics', 'forms', 'overlays', 'navigation', 'tables'],
  },
  'radix-primitives': {
    role: 'foundation',
    style: 'None of its own. The examples are white panels with thin borders and purple text',
    looks: [],
    finish: 'unstyled',
    restyle: 'easy',
    motion: 'none',
    covers: ['basics', 'forms', 'overlays', 'navigation'],
  },
  'headless-ui': {
    role: 'foundation',
    style: 'None of its own. The examples are dark see-through panels with soft corners and small white type',
    looks: [],
    finish: 'unstyled',
    restyle: 'easy',
    motion: 'subtle',
    covers: ['basics', 'forms', 'overlays', 'navigation'],
  },
  'ant-design': {
    role: 'foundation',
    style: 'Bright blue, thin grey borders, small corners, small type and tight rows on white',
    looks: ['corporate', 'dense'],
    finish: 'finished',
    restyle: 'some',
    motion: 'subtle',
    covers: ['basics', 'forms', 'overlays', 'navigation', 'dates', 'tables', 'media', 'files'],
  },
  bootstrap: {
    role: 'foundation',
    style: 'Strong blue, grey borders, small corners and medium system type',
    looks: ['corporate'],
    finish: 'finished',
    restyle: 'some',
    motion: 'subtle',
    covers: ['basics', 'forms', 'overlays', 'navigation', 'tables', 'media'],
  },
}
