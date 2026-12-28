/** Everyone's projects are on these, so another library with the same host has nothing to do with the link. */
const SHARED_HOSTS: ReadonlySet<string> = new Set(['github.com', 'pub.dev'])

/** "https://www.Mantine.dev/?ref=x" and "mantine.dev" are the same link. */
const tidy = (address: string) =>
  address
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '')

const hostOf = (link: string) => link.split('/', 1)[0] ?? ''

/** The link someone searches for. Null when it is not one. Names such as Chart.js look like a link too, so search for the words as well. */
export function readLink(search: string) {
  if (/\s/.test(search) || !(/^https?:\/\//i.test(search) || search.includes('.'))) return null
  return tidy(search) || null
}

/** How well a link fits the site of a library, where higher is better. 0 when it does not. */
export function fitsLink(site: string, link: string) {
  const own = tidy(site)
  // Any page of the site. With both ag-grid.com and ag-grid.com/charts, the longest one is the closest.
  if (`${link}/`.startsWith(`${own}/`)) return 1 + own.length
  // The start of an address, a site without its subdomain, or a subdomain such as docs.mantine.dev.
  return own.startsWith(link) || hostOf(own).endsWith(`.${link}`) || hostOf(link).endsWith(`.${own}`) ? 1 : 0
}

/** For a page outside the part of the site that is in the catalog, such as mui.com/pricing. */
export const hasSameHost = (site: string, link: string) => !SHARED_HOSTS.has(hostOf(link)) && hostOf(tidy(site)) === hostOf(link)
