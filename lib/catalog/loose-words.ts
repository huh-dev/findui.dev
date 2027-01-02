import 'server-only'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cache } from 'react'
import { LOOK_CHOICES, NEEDS, type Filters, type Need } from './filters'
import { isFiller, plainWord, splitWords, type Understood } from './search-words'

type Meaning = Pick<Filters, 'look' | 'has'>

/** Other names for what the filters call "What you need". Only words that mean all of it: someone who searches for "tooltip" does not want every menu. */
const ALSO_CALLED: Readonly<Partial<Record<Need, readonly string[]>>> = {
  charts: ['graphs'],
  tables: ['data grid', 'datagrid'],
  dates: ['date picker', 'datepicker'],
  files: ['upload', 'file uploader'],
}

/** "like a cartoon" is found by "cartoon". */
const keyOf = (phrase: string) =>
  splitWords(phrase)
    .filter((word) => !isFiller(word))
    .map(plainWord)
    .join(' ')

/** The words for looks are only in the table "Reading loose words" of SKILL.md, so an agent and this site understand them the same way. */
function readSkillTable(): [string, Meaning][] {
  const text = readFileSync(join(process.cwd(), 'skills/findui/SKILL.md'), 'utf8')
  const table = /^\| They say \|.*\n\|[ |-]+\n((?:\|.*(?:\n|$))+)/m.exec(text)?.[1]
  if (!table) throw new Error('skills/findui/SKILL.md must have the table that starts with "| They say |"')
  return table
    .trim()
    .split('\n')
    .flatMap((row) => {
      const [, say = '', searchWith = ''] = row.split('|')
      // In the order of the table, because the first look fits best.
      const look = [...searchWith.matchAll(/`([^`]+)`/g)].map(([, name]) => {
        const choice = LOOK_CHOICES.find(({ value }) => value === name)
        if (!choice) throw new Error(`skills/findui/SKILL.md: "${name}" in the table of loose words is not a look`)
        return choice.value
      })
      return say.split(',').map((phrase): [string, Meaning] => [keyOf(phrase), { look, has: [] }])
    })
}

const getMeanings = cache(
  () =>
    new Map<string, Meaning>([
      ...readSkillTable(),
      // "Native" is mostly a part of React Native.
      ...LOOK_CHOICES.filter(({ value }) => value !== 'native').map(({ value, label }): [string, Meaning] => [keyOf(label), { look: [value], has: [] }]),
      ...NEEDS.flatMap(({ value, label }) => [label, ...(ALSO_CALLED[value] ?? [])].map((name): [string, Meaning] => [keyOf(name), { look: [], has: [value] }])),
    ]),
)

/** Turns "goofy with charts" into choices of the filters. The rest are the words it does not know, which have to be in the text of a library. */
export function understand(search: string): { understood: readonly Understood[]; rest: readonly string[] } {
  const meanings = getMeanings()
  const longest = Math.max(...[...meanings.keys()].map((key) => key.split(' ').length))
  const words = splitWords(search).filter((word) => !isFiller(word))
  const understood: Understood[] = []
  const rest: string[] = []
  for (let at = 0; at < words.length; ) {
    let length = Math.min(longest, words.length - at)
    while (length > 0 && !meanings.has(keyOf(words.slice(at, at + length).join(' ')))) length--
    const typed = words.slice(at, at + Math.max(length, 1)).join(' ')
    const meaning = meanings.get(keyOf(typed))
    if (!meaning) rest.push(typed.toLowerCase())
    else if (!understood.some(({ said }) => keyOf(said) === keyOf(typed))) understood.push({ said: typed, ...meaning })
    at += Math.max(length, 1)
  }
  // A name such as "Magic UI" needs all of its words.
  return understood.length > 0 ? { understood, rest } : { understood, rest: splitWords(search.toLowerCase()) }
}
