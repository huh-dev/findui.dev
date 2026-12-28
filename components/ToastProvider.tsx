'use client'

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import Toast from '@/components/arc/toast/toast'

type Show = (title: string, failure?: string) => void

/** One app-wide toast (uiarc), for short confirmations such as "Link copied". With a `failure`, which says why it did not work, it looks like an error. */
const ToastContext = createContext<Show>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; title: string; failure?: string } | null>(null)
  const show = useCallback<Show>((title, failure) => setToast({ id: Date.now(), title, failure }), [])
  return (
    <ToastContext value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center *:pointer-events-auto"
      >
        {toast && (
          <Toast
            key={toast.id}
            title={toast.title}
            description={toast.failure}
            failed={toast.failure !== undefined}
            duration={3200}
            onOpenChange={open => !open && setToast(null)}
          />
        )}
      </div>
    </ToastContext>
  )
}

export const useToast = () => useContext(ToastContext)
