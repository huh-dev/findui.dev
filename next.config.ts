import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // The title and the canonical address are in the head for every visitor. Most AI crawlers do not run the script that would move them there.
  htmlLimitedBots: /.*/,
  // The catalog sends the version of the skill along, and reads it from the skill itself. Adding a library uses the rules of the prompt.
  outputFileTracingIncludes: { '/api/catalog': ['./skills/findui/SKILL.md'], '/api/owner/read': ['./prompts/fill-catalog.md'] },
}

export default nextConfig
