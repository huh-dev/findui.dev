import { useToast } from '@/components/ToastProvider'
import { useReceipt } from '@/components/ui/copy-check'

/** Long enough to read what to do next. */
const HOLD = 2600

/** Copies a text. The first value is true for a moment after it worked, and a toast says when it did not. */
export function useCopy(text: () => string, onCopied?: () => void) {
  const [copied, showCopied] = useReceipt(HOLD)
  const toast = useToast()
  const copy = () =>
    navigator.clipboard.writeText(text()).then(
      () => {
        showCopied()
        onCopied?.()
      },
      () => toast('Could not copy', 'The browser blocked the clipboard.'),
    )
  return [copied, copy] as const
}
