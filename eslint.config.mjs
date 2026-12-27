import next from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const config = [
  ...next,
  ...nextTs,
  { ignores: ['.next/**', 'next-env.d.ts'] },
  {
    // Copied in from beUI as published: the split-flap keeps per-tile bookkeeping in refs during render on purpose.
    files: ['components/motion/split-flap.tsx'],
    rules: { 'react-hooks/refs': 'off' },
  },
]

export default config
