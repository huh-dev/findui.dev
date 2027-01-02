import type { COVERS, LOOKS } from './design'

type Choice<Value extends string> = { value: Value; label: string }

export type Need = 'complete' | Exclude<(typeof COVERS)[number], 'basics'>
export type Price = 'free' | 'mixed' | 'paid'
type Look = (typeof LOOKS)[number]

/** What the filters on /library are called. */
export const NEEDS: readonly Choice<Need>[] = [
  { value: 'complete', label: 'Complete library' },
  { value: 'charts', label: 'Charts' },
  { value: 'tables', label: 'Tables' },
  { value: 'dates', label: 'Calendars' },
  { value: 'forms', label: 'Forms' },
  { value: 'overlays', label: 'Menus' },
  { value: 'navigation', label: 'Navigation' },
  { value: 'chat', label: 'Chat' },
  { value: 'files', label: 'File upload' },
  { value: 'media', label: 'Media' },
  { value: 'effects', label: 'Effects' },
  { value: 'marketing', label: 'Landing pages' },
]

export const PRICES: readonly Choice<Price>[] = [
  { value: 'free', label: 'Free' },
  { value: 'mixed', label: 'Free, some paid' },
  { value: 'paid', label: 'Paid' },
]

export const LOOK_CHOICES: readonly Choice<Look>[] = [
  { value: 'minimal', label: 'Minimal' },
  { value: 'soft', label: 'Soft' },
  { value: 'dense', label: 'Dense' },
  { value: 'colorful', label: 'Colorful' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'glossy', label: 'Glossy' },
  { value: 'playful', label: 'Playful' },
  { value: 'bold', label: 'Bold' },
  { value: 'native', label: 'Native' },
  { value: 'sharp', label: 'Sharp' },
  { value: 'editorial', label: 'Editorial' },
]

export type Order = 'used' | 'new' | 'updated' | 'parts' | 'free' | 'restyle' | 'name' | 'name-back'
export type Only = 'used' | 'picture' | 'restyle'

/** With a search, the best match comes first instead of the most used. */
export const ORDERS: readonly Choice<Order>[] = [
  { value: 'used', label: 'Most used first' },
  { value: 'new', label: 'New first' },
  { value: 'updated', label: 'Updated recently first' },
  { value: 'parts', label: 'Most parts first' },
  { value: 'free', label: 'Free first' },
  { value: 'restyle', label: 'Easiest to restyle first' },
  { value: 'name', label: 'A to Z' },
  { value: 'name-back', label: 'Z to A' },
]

export const ONLY: readonly Choice<Only>[] = [
  { value: 'used', label: 'Most used' },
  { value: 'picture', label: 'With pictures' },
  { value: 'restyle', label: 'Easy to restyle' },
]

export type Filters = {
  /** Empty for all of them. */
  framework: string
  /** It must have all of these. */
  has: readonly Need[]
  /** One of these is enough. */
  price: readonly Price[]
  /** One of these is enough. */
  look: readonly Look[]
  /** It must be all of these. */
  only: readonly Only[]
  search: string
  sort: Order
  page: number
}

const NO_FILTERS: Filters = { framework: '', has: [], price: [], look: [], only: [], search: '', sort: 'used', page: 1 }

/** Room for a pasted link. */
export const LONGEST_SEARCH = 300

/** Reads the address of /library. Words it does not know are left out, so an old link still opens. */
export function readFilters(params: Readonly<Record<string, string | string[] | undefined>>): Filters {
  const all = (field: string) => [params[field] ?? []].flat().flatMap((value) => value.split(','))
  const first = (field: string) => [params[field] ?? ''].flat()[0] ?? ''
  const chosen = <Value extends string>(field: string, choices: readonly Choice<Value>[]) => {
    const given = all(field)
    return choices.flatMap(({ value }) => (given.includes(value) ? [value] : []))
  }
  const page = Number(first('page'))
  return {
    framework: first('framework'),
    has: chosen('has', NEEDS),
    price: chosen('price', PRICES),
    look: chosen('look', LOOK_CHOICES),
    only: chosen('only', ONLY),
    search: first('q').trim().slice(0, LONGEST_SEARCH),
    sort: chosen('sort', ORDERS)[0] ?? 'used',
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  }
}

/** The address that readFilters turns back into the same filters. */
export function libraryAddress(filters: Partial<Filters>) {
  const { framework, has, price, look, only, search, sort, page } = { ...NO_FILTERS, ...filters }
  const query = [
    framework && `framework=${encodeURIComponent(framework)}`,
    has.length > 0 && `has=${has.join(',')}`,
    price.length > 0 && `price=${price.join(',')}`,
    look.length > 0 && `look=${look.join(',')}`,
    only.length > 0 && `only=${only.join(',')}`,
    search && `q=${encodeURIComponent(search)}`,
    sort !== NO_FILTERS.sort && `sort=${sort}`,
    page > 1 && `page=${page}`,
  ].filter(Boolean)
  return query.length > 0 ? `/library?${query.join('&')}` : '/library'
}
