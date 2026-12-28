import 'server-only'
import { lookup } from 'node:dns/promises'
import { createServer, request as forward } from 'node:http'
import { BlockList, connect, isIPv4, type AddressInfo } from 'node:net'

/* The browser that reads a site runs that site's scripts on our server. Everything it asks for goes through here, and only public addresses
   are let through. Otherwise a page could open the database or the other sites that only listen inside the server. */

const inside = new BlockList()
for (const [address, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) inside.addSubnet(address, bits, 'ipv4')

/** Only the ports of websites. */
const PORTS: readonly number[] = [80, 443]

/** The address to connect to. It is looked up once and then used, so a second answer cannot point inside. Only IPv4, which every site has. */
export async function getPublicAddress(host: string) {
  const { address } = await lookup(host, { family: 4 })
  if (!isIPv4(address) || inside.check(address, 'ipv4')) throw new Error(`${host} is not a public address`)
  return address
}

export async function startPublicProxy() {
  const server = createServer(async (request, response) => {
    try {
      const { hostname, port, pathname, search, protocol } = new URL(request.url ?? '')
      if (protocol !== 'http:' || !PORTS.includes(Number(port || 80))) throw new Error('Not a website')
      const answer = forward({ host: await getPublicAddress(hostname), port: Number(port || 80), path: pathname + search, method: request.method, headers: request.headers }, (from) => {
        response.writeHead(from.statusCode ?? 502, from.headers)
        from.pipe(response)
      })
      answer.on('error', () => response.destroy())
      request.pipe(answer)
    } catch {
      response.writeHead(403).end()
    }
  })
  server.on('connect', async (request, socket, head) => {
    socket.on('error', () => {})
    try {
      const { hostname, port } = new URL(`http://${request.url}`)
      // An address leaves out the port when it is 80.
      const to = Number(port || 80)
      if (!PORTS.includes(to)) throw new Error('Not a website')
      const site = connect(to, await getPublicAddress(hostname), () => {
        socket.write('HTTP/1.1 200 Connection Established\r\n\r\n')
        site.write(head)
        site.pipe(socket)
        socket.pipe(site)
      })
      site.on('error', () => socket.destroy())
      socket.on('close', () => site.destroy())
    } catch {
      socket.end('HTTP/1.1 403 Forbidden\r\n\r\n')
    }
  })
  await new Promise<void>((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  return {
    address: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => {
      server.close()
      server.closeAllConnections()
    },
  }
}
