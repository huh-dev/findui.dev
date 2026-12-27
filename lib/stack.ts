import type { Library } from '@/lib/libraries'

/** Major versions. 0 means the project does not have it. */
export type Stack = { react: number; tailwind: number }

/** The lowest stack that covers a need. Packages that come with the install, such as Motion, ask for nothing. */
const LOWEST: Record<string, Partial<Stack>> = {
  React: { react: 18 },
  'React 19': { react: 19 },
  'Tailwind CSS': { tailwind: 3 },
  'Tailwind CSS 4': { tailwind: 4 },
  'shadcn/ui': { react: 18, tailwind: 3 },
}

/** What a library needs and this project does not have. Empty when it works. */
export const missing = (library: Library, stack: Stack) =>
  library.needs.filter(need => {
    const { react = 0, tailwind = 0 } = LOWEST[need] ?? {}
    return stack.react < react || stack.tailwind < tailwind
  })
