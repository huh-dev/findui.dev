import { ViewTransition, type ReactNode } from 'react'

/** A template mounts again for every page, so React sees one page leave and the next arrive. See components/page-change. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-arrives" exit="page-leaves" default="none">
      {children}
    </ViewTransition>
  )
}
