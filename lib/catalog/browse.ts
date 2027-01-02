import 'server-only'
import { cache } from 'react'
import { hasDatabase } from '@/lib/db'
import { FEATURED, getCatalog, getNewLibraries } from '.'
import { RESTYLES } from './design'
import { getHealth, type Health } from './health'
import { libraryAddress, LOOK_CHOICES, NEEDS, ONLY, PRICES, type Filters, type Need, type Only, type Order, type Price } from './filters'
import { fitsLink, hasSameHost, readLink } from './links'
import { understand } from './loose-words'
import { MOST_USED } from './most-used'
import type { LibraryPicture } from './picture-sizes'
import type { Releases } from './releases'
import { getPictures } from './pictures'
import type { CatalogLibrary, Framework } from './schema'
import { plainWord, splitWords, type Understood } from './search-words'

const PAGE_SIZE = 20
const SIMILAR = 4

type NamedFramework = { id: string; name: string }

/** Frameworks that share their libraries, such as React and Next.js, are one group. It has the id of the one the others are based on. */
export type Group = {
  id: string
  /** The one the others are based on comes first. */
  frameworks: readonly NamedFramework[]
  /** Where it comes in the list of frameworks, from the one with the most libraries. */
  place: number
}

type Entry = CatalogLibrary & {
  /** With only the frameworks that this library works in. */
  groups: readonly Group[]
  pictures: readonly LibraryPicture[]
  /** When it was added, in seconds. 0 when that is too long ago to be new. */
  newSince: number
  /** Undefined when the weekly check found nothing about it. */
  health: Health | undefined
}

/** What a list shows about a library. */
export type Listed = { id: string; name: string; fit: string; price: string; frameworks: readonly string[]; mostUsed: boolean; isNew: boolean; picture: LibraryPicture | undefined; releases: Releases | null }

/** Without a database the libraries in lib/libraries.ts are still there, and these are the frameworks they are for. */
const WITHOUT_DATABASE: readonly Pick<Framework, 'id' | 'name' | 'basedOn'>[] = [
  { id: 'react', name: 'React', basedOn: 'html' },
  { id: 'nextjs', name: 'Next.js', basedOn: 'react' },
  { id: 'react-router', name: 'React Router', basedOn: 'react' },
  { id: 'tanstack-start', name: 'TanStack Start', basedOn: 'react' },
  { id: 'vue', name: 'Vue', basedOn: 'html' },
  { id: 'nuxt', name: 'Nuxt', basedOn: 'vue' },
  { id: 'html', name: 'Any website', basedOn: null },
]

/** Everything, once per request. It takes about 10 ms, so the pages are always up to date without a cache. */
const load = cache(async () => {
  const [{ frameworks, libraries }, pictures, added, health] = hasDatabase()
    ? await Promise.all([getCatalog(), getPictures(), getNewLibraries(), getHealth()])
    : [{ frameworks: WITHOUT_DATABASE, libraries: [] }, new Map<string, readonly LibraryPicture[]>(), new Map<string, number>(), new Map<string, Health>()]
  const all = [...FEATURED, ...libraries]

  const byId = new Map(frameworks.map((framework) => [framework.id, framework]))
  // Almost everything is based on html in the end, so html is only the group of what works on any website.
  const groupOf = (id: string): string => {
    const basedOn = byId.get(id)?.basedOn
    return basedOn && basedOn !== 'html' ? groupOf(basedOn) : id
  }
  const withGroupIds = all.map((library) => ({ library, ids: new Set(library.frameworks.map(groupOf)) }))
  const size = (id: string) => withGroupIds.filter(({ ids }) => ids.has(id)).length
  const groups: readonly Group[] = frameworks
    .filter(({ id }) => groupOf(id) === id)
    .map(({ id, name }) => ({ id, size: size(id), frameworks: [{ id, name }, ...frameworks.filter((one) => one.id !== id && groupOf(one.id) === id).map((one) => ({ id: one.id, name: one.name }))] }))
    .filter((group) => group.size > 0)
    .sort((a, b) => b.size - a.size || a.id.localeCompare(b.id))
    .map(({ id, frameworks }, place) => ({ id, frameworks, place }))

  /** A library for React also works in Next.js, but one that is made for Expo does not work in all of React Native. */
  const worksIn = (own: readonly string[], id: string): boolean => {
    if (own.includes(id)) return true
    const basedOn = byId.get(id)?.basedOn
    return !!basedOn && basedOn !== 'html' && worksIn(own, basedOn)
  }
  const entries: readonly Entry[] = withGroupIds.map(({ library, ids }) => ({
    ...library,
    groups: groups.filter(({ id }) => ids.has(id)).map((group) => ({ ...group, frameworks: group.frameworks.filter(({ id }) => worksIn(library.frameworks, id)) })),
    pictures: pictures.get(library.id) ?? [],
    newSince: added.get(library.id) ?? 0,
    health: health.get(library.id),
  }))
  return { groups, entries }
})

/** The catalog has the price as one line of text that starts with what matters most. */
const NOT_ONLY_FREE = /paid|pro\b|[$€;]|under|below|plan|bill|cost|production/i
function priceOf({ price }: CatalogLibrary): Price {
  if (/^(paid|from\b|[$€])/i.test(price)) return 'paid'
  return /^free\b/i.test(price) && !NOT_ONLY_FREE.test(price) ? 'free' : 'mixed'
}
const priceLabel = (library: CatalogLibrary) => PRICES.find(({ value }) => value === priceOf(library))?.label ?? ''

const hasNeed = ({ role, covers }: CatalogLibrary, need: Need) => (need === 'complete' ? role === 'foundation' : covers.includes(need))

const has = ({ frameworks }: Group, framework: string) => frameworks.some(({ id }) => id === framework)
const worksWith = ({ groups }: Entry, framework: string) => groups.some((group) => has(group, framework))

/** How early it comes in the most used ones of a framework, or of any framework. Infinity when it is not one of them. */
function usedRank({ id, groups }: Entry, framework = '') {
  const ranks = groups.map((group) => {
    const rank = framework && !has(group, framework) ? -1 : (MOST_USED[group.id]?.indexOf(id) ?? -1)
    // The first of every framework come before the second ones.
    return rank < 0 ? Infinity : rank * 100 + group.place
  })
  return Math.min(...ranks)
}
const isMostUsed = (entry: Entry, framework?: string) => usedRank(entry, framework) < Infinity

/** Made for a few things only, such as a chart library. */
const isSpecialist = ({ role, covers }: CatalogLibrary) => role === 'addition' && covers.length <= 3

const byName = (a: CatalogLibrary, b: CatalogLibrary) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })

/** The most used ones first, then those with a picture. Someone who needs charts gets chart libraries before big sets that also have charts. */
const byUse = (framework: string, special: boolean) => (a: Entry, b: Entry) => {
  const [first, second] = [usedRank(a, framework), usedRank(b, framework)]
  return (
    Number(second < Infinity) - Number(first < Infinity) ||
    (special ? Number(isSpecialist(b)) - Number(isSpecialist(a)) : 0) ||
    (first === second ? 0 : first - second) ||
    Number(b.pictures.length > 0) - Number(a.pictures.length > 0) ||
    byName(a, b)
  )
}

const PRICE_ORDER = PRICES.map(({ value }) => value)

/** Equals stay in the order of byUse. */
const ORDER: Readonly<Record<Exclude<Order, 'used'>, (a: Entry, b: Entry) => number>> = {
  new: (a, b) => b.newSince - a.newSince,
  updated: (a, b) => (b.health?.lastRelease ?? '').localeCompare(a.health?.lastRelease ?? ''),
  parts: (a, b) => b.covers.length - a.covers.length,
  free: (a, b) => PRICE_ORDER.indexOf(priceOf(a)) - PRICE_ORDER.indexOf(priceOf(b)),
  restyle: (a, b) => RESTYLES.indexOf(a.restyle) - RESTYLES.indexOf(b.restyle),
  name: byName,
  'name-back': (a, b) => byName(b, a),
}

const isOnly = (entry: Entry, only: Only, framework: string) =>
  only === 'used' ? isMostUsed(entry, framework) : only === 'picture' ? entry.pictures.length > 0 : entry.restyle === 'easy'

const toListed = (entry: Entry, framework?: string): Listed => ({
  id: entry.id,
  name: entry.name,
  fit: entry.fit,
  price: priceLabel(entry),
  frameworks: entry.groups.flatMap(({ frameworks }) => frameworks.map(({ name }) => name)),
  mostUsed: isMostUsed(entry, framework),
  isNew: entry.newSince > 0,
  picture: entry.pictures[0],
  releases: entry.health?.releases ?? null,
})

/** Every word has to be in the name or in what it is best at. */
function matchesSearch({ name, fit }: CatalogLibrary, words: readonly string[]) {
  const text = `${name} ${fit}`.toLowerCase()
  return words.every((word) => text.includes(word))
}

/** Whether "soft" is a word of the name, as in LoreSoft but not in Software Mansion. */
function isInName({ name }: CatalogLibrary, said: string) {
  const own = new Set(name.replace(/([a-z\d])([A-Z])/g, '$1 $2').split(/[^\p{L}\p{N}]+/u).map(plainWord))
  return splitWords(said).every((word) => own.has(plainWord(word)))
}

/** Lower is better: the name starts with it, the name has it, the description has it, or it only fits what the words mean. */
function searchRank(library: CatalogLibrary, search: string) {
  const at = library.name.toLowerCase().indexOf(search)
  return at >= 0 ? Math.min(at, 1) : matchesSearch(library, splitWords(search)) ? 2 : 3
}

/** How well it has the looks that the words mean. The first look of a word counts more than all the others together. */
const looksRank = ({ looks }: CatalogLibrary, understood: readonly Understood[]) =>
  understood.reduce((sum, { look }) => sum + look.reduce((own, one, place) => own + (looks.includes(one) ? 2 ** -place : 0), 0), 0)

/** The libraries that fit what was typed: words, or a link to a library. */
function findSearched(entries: readonly Entry[], search: string, words: readonly string[]) {
  const link = readLink(search)
  const found = entries.filter((entry) => matchesSearch(entry, words) || (link && fitsLink(entry.site, link) > 0))
  return link && found.length === 0 ? entries.filter(({ site }) => hasSameHost(site, link)) : found
}

/** The site of the link comes first, then the best names, then the best looks. */
function bySearch(search: string, understood: readonly Understood[], rest: readonly string[]) {
  // For "a soft library" the names with "soft" come first too.
  const short = [...understood.map(({ said }) => said.toLowerCase()), ...rest].join(' ')
  const rank = (entry: Entry) => Math.min(searchRank(entry, search), searchRank(entry, short))
  const link = readLink(search)
  const fits = ({ site }: Entry) => (link ? fitsLink(site, link) : 0)
  return (a: Entry, b: Entry) => fits(b) - fits(a) || rank(a) - rank(b) || looksRank(b, understood) - looksRank(a, understood)
}

/** One part of /library, and how many libraries every other choice would give. */
export async function browse(asked: Filters) {
  const { groups, entries } = await load()
  const framework = groups.some(({ frameworks }) => frameworks.some(({ id }) => id === asked.framework)) ? asked.framework : ''
  const { price, only, sort } = asked
  const search = asked.search.toLowerCase()
  const { understood, rest } = understand(asked.search)
  const searched = findSearched(entries, search, rest)
  // What the words mean is the same as choosing it at the side.
  const look = [...asked.look, ...understood.flatMap((one) => one.look)]
  const lookWords = understood.filter((one) => one.look.length > 0)
  const needWords = understood.filter((one) => one.has.length > 0)
  const hasLook = (entry: Entry) =>
    look.length === 0 ||
    look.some((one) => entry.looks.includes(one)) ||
    // A name wins from a look, but not from one that was chosen at the side.
    (asked.look.length === 0 && lookWords.every(({ said }) => isInName(entry, said)))
  /** A field where one choice is enough counts its other choices as if nothing was chosen in it. */
  const matching = (except?: 'framework' | 'price' | 'look') =>
    searched.filter(
      (entry) =>
        (except === 'framework' || !framework || worksWith(entry, framework)) &&
        asked.has.every((need) => hasNeed(entry, need)) &&
        needWords.every(({ said, has }) => has.every((need) => hasNeed(entry, need)) || isInName(entry, said)) &&
        only.every((one) => isOnly(entry, one, framework)) &&
        (except === 'price' || price.length === 0 || price.includes(priceOf(entry))) &&
        (except === 'look' || hasLook(entry)),
    )

  const special = [...asked.has, ...understood.flatMap((one) => one.has)].some((need) => need !== 'complete')
  const found = matching().sort(byUse(framework, special))
  // Sorting keeps the order of equals, so within the best names the most used ones still come first.
  if (search) found.sort(bySearch(search, understood, rest))
  if (sort !== 'used') found.sort(ORDER[sort])

  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE))
  const page = Math.min(asked.page, pages)
  const [anyFramework, anyPrice, anyLook] = [matching('framework'), matching('price'), matching('look')]
  const filters: Filters = { ...asked, framework, page }
  const frameworkChoice = ({ id, name }: NamedFramework) => ({ value: id, label: name, count: anyFramework.filter((entry) => worksWith(entry, id)).length })
  return {
    total: entries.length,
    filters,
    /** What the words of the search mean. */
    understood,
    found: found.length,
    /** The address of the next ones. Null after the last. */
    next: page < pages ? libraryAddress({ ...filters, page: page + 1 }) : null,
    libraries: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((entry) => toListed(entry, framework)),
    choices: {
      framework: [
        { value: '', label: 'All', count: anyFramework.length, more: [] },
        ...groups.flatMap(({ frameworks: [base, ...more] }) => (base ? [{ ...frameworkChoice(base), more: more.map(frameworkChoice) }] : [])),
      ],
      has: NEEDS.map((need) => ({ ...need, count: found.filter((entry) => hasNeed(entry, need.value)).length })),
      price: PRICES.map((one) => ({ ...one, count: anyPrice.filter((entry) => priceOf(entry) === one.value).length })),
      only: ONLY.map((one) => ({ ...one, count: found.filter((entry) => isOnly(entry, one.value, framework)).length })),
      look: LOOK_CHOICES.map((one) => ({ ...one, count: anyLook.filter((entry) => entry.looks.includes(one.value)).length })),
    },
  }
}

export type Choices = Awaited<ReturnType<typeof browse>>['choices']

/** For the sitemap: the id of everything that has its own page. */
export async function getAllIds() {
  const { groups, entries } = await load()
  return { frameworks: groups.flatMap(({ frameworks }) => frameworks.map(({ id }) => id)), libraries: entries.map(({ id }) => id) }
}

/** The libraries of a comparison, in the order of the address. One that is not in the catalog is left out. */
export async function getCompared(ids: readonly string[]) {
  const { entries } = await load()
  return ids.flatMap((id) => entries.find((entry) => entry.id === id) ?? [])
}

/** Everything about one library, and a few like it for the same framework. Null when there is none with this id. */
export async function getLibraryPage(id: string) {
  const { entries } = await load()
  const library = entries.find((entry) => entry.id === id)
  if (!library) return null
  const framework = library.groups[0]?.frameworks[0]?.id
  const kind = NEEDS.find(({ value }) => (library.role === 'foundation' ? value === 'complete' : value === library.covers[0]))?.value
  const similar = entries
    .filter((entry) => entry !== library && !!framework && worksWith(entry, framework) && entry.role === library.role && (!kind || hasNeed(entry, kind)))
    .sort(byUse(framework ?? '', library.role === 'addition'))
  return {
    library,
    mostUsed: isMostUsed(library),
    isNew: library.newSince > 0,
    similar: similar.slice(0, SIMILAR).map((entry) => toListed(entry, framework)),
    /** The filters that show all the similar ones. */
    more: { framework, has: kind ? [kind] : [] } satisfies Partial<Filters>,
  }
}
