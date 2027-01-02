import type { Library } from '@/lib/libraries'
import { COVERS, FINISHES, LOOKS, MOTIONS, RESTYLES, ROLES, type Design } from './design'

export const PLATFORMS = ['web', 'ios', 'android', 'macos', 'windows', 'linux'] as const
type Platform = (typeof PLATFORMS)[number]

export type Framework = {
  id: string
  name: string
  platforms: readonly Platform[]
  /** Libraries for this other framework also work here, as React libraries do in Next.js. */
  basedOn: string | null
  site: string
}

/** A library that came in through the API. Its pictures are sent on their own, and it says which frameworks it is made for. */
export type CatalogLibrary = Omit<Library, 'parts' | 'pages' | 'needs' | 'package'> & Design & {
  needs: readonly string[]
  frameworks: readonly string[]
  /** The name in the package registry. Null when there is no package, as with copied code. */
  package: string | null
}

export type Catalog = { frameworks: readonly Framework[]; libraries: readonly CatalogLibrary[] }

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SITE = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[\w\-./~%@+#?=&]*)?$/i
/** Agents run the install line, so it can only be one plain command. */
const CHAINED = /[;&|`$<>\\]/

/** Reads one entry and collects everything that is wrong with it, so the caller can fix it all in one go. */
class Reader {
  private readonly seen = new Set<string>()
  private readonly entry: Record<string, unknown>

  constructor(
    entry: unknown,
    private readonly at: string,
    private readonly errors: string[],
  ) {
    const isObject = typeof entry === 'object' && entry !== null && !Array.isArray(entry)
    if (!isObject) errors.push(`${at}: must be an object`)
    this.entry = isObject ? { ...entry } : {}
  }

  fail(field: string, problem: string) {
    this.errors.push(`${this.at}.${field}: ${problem}`)
  }

  private take(field: string) {
    this.seen.add(field)
    return this.entry[field]
  }

  private check(field: string, value: unknown, max: number): string {
    if (typeof value !== 'string' || !value.trim()) this.fail(field, 'must be a text that is not empty')
    else if (value.trim().length > max) this.fail(field, `is ${value.trim().length} characters, the most is ${max}`)
    else if (/\p{Cc}/u.test(value.trim())) this.fail(field, 'must be one line')
    else return value.trim()
    return ''
  }

  text(field: string, max: number) {
    return this.check(field, this.take(field), max)
  }

  optional(field: string, max: number) {
    const value = this.take(field)
    return value === undefined || value === null ? null : this.check(field, value, max)
  }

  id() {
    const id = this.text('id', 40)
    if (id && !ID.test(id)) this.fail('id', 'must be lowercase words with dashes, such as "nuxt-ui"')
    return id
  }

  site() {
    const site = this.text('site', 200)
      .replace(/^https?:\/\//i, '')
      .replace(/\/+$/, '')
    if (site && !SITE.test(site)) this.fail('site', 'must be a web address')
    return site
  }

  install() {
    const install = this.text('install', 200)
    if (CHAINED.test(install)) this.fail('install', 'must be one plain command, without ; & | ` $ < > or \\')
    return install
  }

  list(field: string, min: number, max: number): string[] {
    const value = this.take(field)
    if (!Array.isArray(value) || value.length < min || value.length > max) {
      this.fail(field, `must be a list of ${min} to ${max} texts`)
      return []
    }
    return [...new Set(value.map((one, i) => this.check(`${field}[${i}]`, one, 40)))]
  }

  /** One word from a fixed list. A wrong one is reported, and then nothing is saved, so what comes back does not matter. */
  choice<T extends string>(field: string, options: readonly [T, ...T[]]): T {
    const value = this.take(field)
    const found = options.find((one) => one === value)
    if (!found) this.fail(field, `must be one of ${options.join(', ')}`)
    return found ?? options[0]
  }

  /** Words from a fixed list. */
  choices<T extends string>(field: string, options: readonly T[], min: number, max: number): T[] {
    const given = this.list(field, min, max)
    const known = options.filter((one) => given.some((word) => word === one))
    if (known.length < given.length) this.fail(field, `can only have ${options.join(', ')}`)
    return known
  }

  /** A field nobody reads is most likely a spelling mistake. */
  done() {
    for (const field of Object.keys(this.entry)) if (!this.seen.has(field)) this.fail(field, 'is not a known field')
  }
}

export function readFramework(entry: unknown, at: string, errors: string[]): Framework {
  const reader = new Reader(entry, at, errors)
  const platforms = reader.choices('platforms', PLATFORMS, 1, PLATFORMS.length)
  const framework = { id: reader.id(), name: reader.text('name', 40), platforms, basedOn: reader.optional('basedOn', 40), site: reader.site() }
  reader.done()
  return framework
}

export function readLibrary(entry: unknown, at: string, errors: string[]): CatalogLibrary {
  const reader = new Reader(entry, at, errors)
  const library = {
    id: reader.id(),
    name: reader.text('name', 40),
    fit: reader.text('fit', 60),
    frameworks: reader.list('frameworks', 1, 12),
    needs: reader.list('needs', 1, 6),
    price: reader.text('price', 60),
    install: reader.install(),
    skip: reader.text('skip', 60),
    check: reader.text('check', 80),
    site: reader.site(),
    package: reader.optional('package', 120),
    role: reader.choice('role', ROLES),
    style: reader.text('style', 140),
    looks: reader.choices('looks', LOOKS, 0, 3),
    finish: reader.choice('finish', FINISHES),
    restyle: reader.choice('restyle', RESTYLES),
    motion: reader.choice('motion', MOTIONS),
    covers: reader.choices('covers', COVERS, 1, COVERS.length),
  }
  if (library.looks.length === 0 && library.finish !== 'unstyled') reader.fail('looks', 'can only be empty when finish is "unstyled"')
  reader.done()
  return library
}
