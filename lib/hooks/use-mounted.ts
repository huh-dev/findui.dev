import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** False during server render and hydration, true after: for values only the browser knows, such as the resolved theme. */
export const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false)
