import type { NextFetchEvent, NextRequest } from 'next/server'
import { startsAgentVisit } from '@/lib/agent-visits'
import { hasDatabase } from '@/lib/db'
import { addVisit } from '@/lib/visits'

/** Counts the visits of agents. They do not run the script that counts people. The request itself goes on unchanged. */
export function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!hasDatabase() || !startsAgentVisit(request)) return
  event.waitUntil(addVisit().catch((error) => console.error('The visit of an agent could not be counted', error)))
}

export const config = {
  // The pages and the catalog, without files such as pictures, robots.txt and the sitemap. The MCP server counts for itself, in lib/mcp/server.ts.
  matcher: ['/api/catalog', '/((?!api/|mcp$|_next/|.*\\.).*)'],
}
