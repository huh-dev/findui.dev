import type { Filters } from './filters'

/** Words that only hold a sentence together, such as in "something goofy with charts". */
const FILLERS: ReadonlySet<string> = new Set(
  'a an and the for with like in of or that is has have very really some something i want need me my look looks looking feel style ui library libraries kit'.split(' '),
)

/** What a part of the search was understood as. */
export type Understood = Pick<Filters, 'look' | 'has'> & {
  /** As it was typed. */
  said: string
}

/** "Charts," and "chart" are the same word. */
export const plainWord = (typed: string) =>
  typed
    .toLowerCase()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    .replace(/(?<=[^s]{3})s$/, '')

export const splitWords = (text: string) => text.split(/\s+/).filter(Boolean)
const FILLER_WORDS: ReadonlySet<string> = new Set([...FILLERS].map(plainWord))
export const isFiller = (typed: string) => FILLER_WORDS.has(plainWord(typed)) || plainWord(typed) === ''

/** The search without what was understood as one of these, and without a "with" that is left at the start or the end. */
export function withoutWords(search: string, understood: readonly Understood[]) {
  if (understood.length === 0) return search
  const gone = new Set(understood.flatMap(({ said }) => splitWords(said)).map(plainWord))
  const left = splitWords(search).filter((word) => isFiller(word) || !gone.has(plainWord(word)))
  const first = left.findIndex((word) => !isFiller(word))
  return first < 0 ? '' : left.slice(first, left.findLastIndex((word) => !isFiller(word)) + 1).join(' ')
}
