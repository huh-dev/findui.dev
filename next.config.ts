import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // The catalog sends the version of the skill along, and reads it from the skill itself.
  outputFileTracingIncludes: { '/api/catalog': ['./skills/findui/SKILL.md'] },
}

export default nextConfig
