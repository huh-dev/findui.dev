import { useLayoutEffect, useRef, type RefObject } from 'react'
import { CopyCheck } from '@/components/ui/copy-check'
import { ONCE_PROMPT, SKILL_COMMAND, SKILL_PROMPT } from '@/lib/skill'
import { cn } from '@/lib/utils'
import s from './halves.module.css'
import { Pocket } from './Pocket'
import { useCopy } from './use-copy'

type HalfProps = {
  ref?: RefObject<HTMLButtonElement | null>
  className: string | undefined
  title: string
  about: string
  action: string
  text: () => string
  onCopied: (from: DOMRect) => void
}

/** One half. All of it copies. */
function Half({ ref, className, title, about, action, text, onCopied }: HalfProps) {
  const own = useRef<HTMLButtonElement>(null)
  const button = ref ?? own
  const [copied, copy] = useCopy(text, () => {
    if (button.current) onCopied(button.current.getBoundingClientRect())
  })
  return (
    <>
      <button ref={button} type="button" className={cn(s.half, className)} onClick={copy}>
        <span className={s.title}>{title}</span>
        <span className={s.about}>{about}</span>
        <span className={s.go}>
          <CopyCheck copied={copied} size={18} strokeWidth={2} />
          {copied ? 'Copied, now paste it' : action}
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Copied. Paste it into your coding agent.' : ''}
      </span>
    </>
  )
}

function CommandLink() {
  const [copied, copy] = useCopy(() => SKILL_COMMAND)
  return (
    <>
      {/* The hidden label keeps the width, so the row does not jump. */}
      <button type="button" className={s.link} onClick={copy} title={SKILL_COMMAND}>
        <span className={s.keep} aria-hidden="true">
          Copy the command
        </span>
        <span>{copied ? 'Copied' : 'Copy the command'}</span>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Copied. Run it in your project’s terminal.' : ''}
      </span>
    </>
  )
}

type Props = {
  /** Points at the blue half. */
  first: RefObject<HTMLButtonElement | null>
  /** The button they come from and go back to. */
  pill: RefObject<HTMLButtonElement | null>
  /** They move back together. */
  closing: boolean
  onCopied: (from: DOMRect) => void
  onClose: () => void
}

/** What the front page's button splits into. */
export function Halves({ first, pill, closing, onCopied, onClose }: Props) {
  const two = useRef<HTMLDivElement>(null)

  // Tells each half where the button is and how much smaller, and the button how big the blue half is,
  // so all three move as one.
  useLayoutEffect(() => {
    const row = two.current
    const button = pill.current
    if (!row || !button) return
    for (const half of row.querySelectorAll<HTMLElement>(':scope > button')) {
      const x = row.offsetWidth / 2 - half.offsetLeft - half.offsetWidth / 2
      const wide = button.offsetWidth / half.offsetWidth
      const high = button.offsetHeight / half.offsetHeight
      half.style.setProperty('--button', `translate(${x}px, ${-half.offsetTop}px) scale(${wide}, ${high})`)
      if (half === first.current) button.style.setProperty('--half', `translate(${-x}px, ${half.offsetTop}px) scale(${1 / wide}, ${1 / high})`)
    }
  }, [first, pill, closing])

  return (
    <div className={s.root} data-closing={closing || undefined} role="group" aria-label="Add findui to your agent">
      <div className={s.pocket}>
        <Pocket />
      </div>
      <div ref={two} className={s.two}>
        <Half
          ref={first}
          className={s.skill}
          title="Add the skill"
          about="Your agent uses it every time you need a UI library, and picks from the whole catalog."
          action="Copy for my agent"
          text={() => SKILL_PROMPT}
          onCopied={onCopied}
        />
        <Half
          className={s.prompt}
          title="Use the prompt once"
          about="Nothing to install. Your agent looks through the catalog on findui.dev."
          action="Copy prompt"
          text={() => ONCE_PROMPT}
          onCopied={onCopied}
        />
      </div>
      <div className={s.under}>
        <CommandLink />
        <button type="button" className={s.link} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}
