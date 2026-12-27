'use client'

import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import { useRef } from 'react'
import s from './gallery.module.css'

type Props<Value extends string | number> = {
  /** What the choice is about, for screen readers. */
  name: string
  /** Each label is written so it reads on in the sentence. */
  options: readonly { value: Value; label: string }[]
  value: Value
  onChange: (value: Value) => void
}

/** An underlined word in the sentence that opens a menu with the other words that fit there. */
export function SentenceMenu<Value extends string | number>({ name, options, value, onChange }: Props<Value>) {
  const chosen = options.find((option) => option.value === value)?.label
  const trigger = useRef<HTMLButtonElement>(null)
  const byPointer = useRef(false)
  return (
    // Not modal, so the page keeps its scrollbar. Not in a portal, so the menu keeps the colours of the page.
    <Menu.Root modal={false}>
      <Menu.Trigger ref={trigger} className={s.word} aria-label={`${name}: ${chosen}`}>
        {chosen}
        <ChevronDown aria-hidden size={18} />
      </Menu.Trigger>
      <Menu.Content
        className={s.menu}
        align="start"
        sideOffset={8}
        collisionPadding={16}
        loop
        onPointerDownCapture={() => (byPointer.current = true)}
        onKeyDownCapture={() => (byPointer.current = false)}
        onCloseAutoFocus={(event) => {
          // After a click on an option the focus still returns to the word, only without the ring.
          if (!byPointer.current) return
          byPointer.current = false
          event.preventDefault()
          trigger.current?.focus({ focusVisible: false } as FocusOptions)
        }}
      >
        <Menu.RadioGroup
          value={String(value)}
          onValueChange={(next) => {
            const option = options.find((one) => String(one.value) === next)
            if (option) onChange(option.value)
          }}
        >
          {options.map((option) => (
            <Menu.RadioItem key={option.value} value={String(option.value)} className={s.option}>
              {option.label}
              <Menu.ItemIndicator>
                <Check aria-hidden size={16} />
              </Menu.ItemIndicator>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  )
}
