import type { CatalogLibrary } from '@/lib/catalog/schema'

export type Draft = CatalogLibrary
export type Field = keyof Draft

/** What to say next to a field. */
export type Notes = Partial<Record<Field, string>>

/** The two themes of one picture, as data addresses, because nothing is stored before the library is added. */
export type DraftPicture = { light: string; dark: string | null }

export type Step = 'open' | 'facts' | 'pictures' | 'look'

/** What the server sends while it reads a site, one per line. */
export type ReadEvent =
  | { type: 'step'; step: Step }
  | { type: 'facts'; draft: Draft }
  /** It is in the catalog already. The picked ones in lib/libraries.ts can only change in the code. */
  | { type: 'known'; id: string; name: string; fixed: boolean }
  | { type: 'ready'; draft: Draft; pictures: DraftPicture[]; notes: Notes; warnings: string[] }
  | { type: 'failed'; message: string }

/** Turns the problems the catalog finds, such as "libraries[0].fit: is 70 characters", into one note per field. The rest is about the whole library. */
export function sortProblems(errors: readonly string[]) {
  const notes: Notes = {}
  const others: string[] = []
  for (const error of errors) {
    const { field, problem } = /^\w+(?:\[\d+\])?\.(?<field>\w+)[^:]*: (?<problem>.*)$/.exec(error)?.groups ?? {}
    if (field && problem) notes[field as Field] ??= `This ${problem}`
    else others.push(error)
  }
  return { notes, others }
}
