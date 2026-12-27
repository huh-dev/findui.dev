'use client'

import type { ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { ThemeProvider } from 'next-themes'
import { ToastProvider } from '@/components/ToastProvider'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem storageKey="findui-color-mode" disableTransitionOnChange>
      {/* Every motion/react animation drops movement when the OS asks for less motion. */}
      <MotionConfig reducedMotion="user">
        <ToastProvider>{children}</ToastProvider>
      </MotionConfig>
    </ThemeProvider>
  )
}
