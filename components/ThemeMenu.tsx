'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { DropdownMenu } from '@/components/arc/dropdown-menu/dropdown-menu'

export function ThemeMenu() {
  const { setTheme } = useTheme()
  return (
    <DropdownMenu
      label="Theme"
      items={[
        { label: 'Light', icon: <Sun size={16} />, onSelect: () => setTheme('light') },
        { label: 'Dark', icon: <Moon size={16} />, onSelect: () => setTheme('dark') },
        { label: 'System', icon: <Monitor size={16} />, onSelect: () => setTheme('system') },
      ]}
    />
  )
}
