import type { Browser, BrowserContext, Page } from 'playwright-core'

/** One picture as a PNG, and where on the site it came from. */
export type Taken = { how: 'example' | 'readme' | 'home page'; picture: Buffer; url?: string; path?: string; score?: number }

/** Opens a page and takes away what lies over it. Throws when the site shows an error or a check for robots. */
export function open(page: Page, url: string): Promise<void>
export function getLinks(page: Page): Promise<{ url: string; text: string }[]>
export function lastWord(url: string): string
export function isEmpty(picture: Buffer): Promise<boolean>
export function takeLight(page: Page, library: { site: string; role: string; covers: readonly string[]; examples?: readonly string[] }): Promise<Taken[]>
export function takeDark(page: Page, taken: Taken): Promise<Buffer | null>
export function openContext(browser: Browser, theme: 'light' | 'dark'): Promise<BrowserContext>
