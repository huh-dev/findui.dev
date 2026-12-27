import { COVERS, FINISHES, LOOKS, ROLES } from './design'

/** The words an agent can search with. An empty list means that anything is fine. */
export type Search = {
  role: readonly (typeof ROLES)[number][]
  finish: readonly (typeof FINISHES)[number][]
  /** It must have all of these. */
  covers: readonly (typeof COVERS)[number][]
  /** It must have at least one of these. */
  looks: readonly (typeof LOOKS)[number][]
}

const FIELDS = ['framework', 'role', 'finish', 'covers', 'looks']

/** Reads ?covers=tables,dates&looks=minimal. A wrong word is an error, because ignoring it would give the wrong libraries. */
export function readSearch(params: URLSearchParams): { search: Search; errors: readonly string[] } {
  const errors = [...new Set(params.keys())].filter((field) => !FIELDS.includes(field)).map((field) => `${field}: is not known, use ${FIELDS.join(', ')}`)
  const words = <T extends string>(field: string, options: readonly T[]): T[] => {
    const given = params.getAll(field).flatMap((value) => value.split(',').map((word) => word.trim()))
    const wrong = given.filter((word) => !options.some((one) => one === word))
    if (wrong.length > 0) errors.push(`${field}: "${wrong.join(', ')}" is not known, use ${options.join(', ')}`)
    return options.filter((one) => given.includes(one))
  }
  return { search: { role: words('role', ROLES), finish: words('finish', FINISHES), covers: words('covers', COVERS), looks: words('looks', LOOKS) }, errors }
}
