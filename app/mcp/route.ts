import { createMcpHandler, originValidationResponse } from '@modelcontextprotocol/server'
import { makeServer } from '@/lib/mcp/server'
import { SITE_URL } from '@/lib/seo'

/** A search is a few words, so anything large is a mistake. */
const MOST_BYTES = 100_000

const handler = createMcpHandler(({ requestInfo }) => makeServer(requestInfo), {
  maxRequestBodySize: MOST_BYTES,
  // Nothing here changes while an agent is connected, so there is nothing to wait for.
  maxSubscriptions: 0,
  onerror: (error) => console.error('The MCP server refused a request', error),
})

/** findui for agents that connect to an MCP server. Open to everyone and read only. Apps send no Origin, and a browser on another website may not use it. */
const serve = (request: Request) => originValidationResponse(request, [new URL(SITE_URL).hostname]) ?? handler.fetch(request)

export { serve as DELETE, serve as GET, serve as POST }
