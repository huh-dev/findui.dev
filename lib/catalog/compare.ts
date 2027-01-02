/** More than this does not fit next to each other. */
export const MOST_COMPARED = 3
/** One library is not a comparison. */
export const LEAST_COMPARED = 2

export const compareAddress = (ids: readonly string[]) => `/compare?ids=${ids.map(encodeURIComponent).join(',')}`

/** Reads the address of /compare. The same library twice counts once. */
export const readCompared = (ids: string | string[] | undefined) => [...new Set([ids ?? []].flat().flatMap((one) => one.split(',')).map((id) => id.trim().toLowerCase()).filter(Boolean))]
