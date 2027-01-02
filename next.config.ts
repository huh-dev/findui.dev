import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // The title and the canonical address are in the head for every visitor. Most AI crawlers do not run the script that would move them there.
  htmlLimitedBots: /.*/,
  // The catalog sends the version of the skill along, and the search on /library knows its loose words. Both read them from the skill itself.
  outputFileTracingIncludes: { '/api/catalog': ['./skills/findui/SKILL.md'], '/library': ['./skills/findui/SKILL.md'], '/api/library': ['./skills/findui/SKILL.md'] },
}

export default nextConfig
