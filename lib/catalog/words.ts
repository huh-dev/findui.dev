import type { COVERS } from './design'
import { NEEDS } from './filters'

type Part = (typeof COVERS)[number]

/** How the catalog says that the install line is for one of several frameworks. */
const OWN_PACKAGE = 'The package for your framework'

const PARTS: readonly { value: Part; label: string }[] = [{ value: 'basics', label: 'Buttons and basics' }, ...NEEDS.flatMap(({ value, label }) => (value === 'complete' ? [] : [{ value, label }]))]

export const partName = (part: Part) => PARTS.find(({ value }) => value === part)?.label ?? part

/** Every part that at least one of these has, always in the same order. */
export const partsOf = (libraries: readonly { covers: readonly Part[] }[]) => PARTS.filter(({ value }) => libraries.some(({ covers }) => covers.includes(value)))

/** What you need before you install it, without the line about its package. */
export const neededFor = ({ needs }: { needs: readonly string[] }) => needs.filter((need) => need !== OWN_PACKAGE)
