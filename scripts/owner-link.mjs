/* Prints the private link that lets a device add libraries. Open it once on every device, and keep it as secret as a password.
   Local: pnpm owner:link
   Live:  run it on the server, or with OWNER_KEY=<the key of the live server>: pnpm owner:link https://findui.dev */
const key = process.env.OWNER_KEY
if (!key || key.length < 32) throw new Error('Set OWNER_KEY in .env first. Make one with: openssl rand -hex 32')
console.log(new URL(`/library#key=${key}`, process.argv[2] ?? 'http://localhost:3000').href)
