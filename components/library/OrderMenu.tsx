'use client'

import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import { useRef } from 'react'
import type { Choices } from '@/lib/catalog/browse'
import { ORDERS, type Filters, type Only, type Order } from '@/lib/catalog/filters'
import s from './order-menu.module.css'

type Props = {
  filters: Filters
  only: Choices['only']
  onOrder: (order: Order) => void
  onOnly: (only: Only) => void
}

/** The order of the libraries, and a few quick filters. */
export function OrderMenu({ filters, only, onOrder, onOnly }: Props) {
  const trigger = useRef<HTMLButtonElement>(null)
  const byPointer = useRef(false)
  const orders = ORDERS.map((order) => (order.value === 'used' && filters.search ? { ...order, label: 'Best match first' } : order))
  const chosen = orders.find(({ value }) => value === filters.sort)?.label
  return (
    // Not modal, so the page keeps its scrollbar. Not in a portal, so the menu keeps the colours of the page.
    <div className={s.root}>
      <Menu.Root modal={false}>
        <Menu.Trigger ref={trigger} className={s.trigger} aria-label={`Order and more filters: ${chosen}`}>
          <span>{chosen}</span>
          <ChevronDown aria-hidden size={16} />
        </Menu.Trigger>
        <Menu.Content
          className={s.menu}
          align="end"
          sideOffset={8}
          collisionPadding={12}
          loop
          onPointerDownCapture={() => (byPointer.current = true)}
          onKeyDownCapture={() => (byPointer.current = false)}
          onCloseAutoFocus={(event) => {
            // After a click the focus still returns to the button, only without the ring.
            if (!byPointer.current) return
            byPointer.current = false
            event.preventDefault()
            trigger.current?.focus({ focusVisible: false, preventScroll: true } as FocusOptions)
          }}
        >
          <Menu.Label className={s.title}>Order</Menu.Label>
          <Menu.RadioGroup
            value={filters.sort}
            onValueChange={(next) => {
              const order = ORDERS.find(({ value }) => value === next)
              if (order) onOrder(order.value)
            }}
          >
            {orders.map(({ value, label }) => (
              <Menu.RadioItem key={value} value={value} className={s.option}>
                {label}
                <Menu.ItemIndicator className={s.tick}>
                  <Check aria-hidden size={16} />
                </Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
          <Menu.Separator className={s.line} />
          <Menu.Label className={s.title}>Only show</Menu.Label>
          {only.map(({ value, label, count }) => {
            const checked = filters.only.includes(value)
            return (
              <Menu.CheckboxItem
                key={value}
                className={s.option}
                checked={checked}
                disabled={count === 0 && !checked}
                onCheckedChange={() => onOnly(value)}
                // Stays open, because you can take more than one.
                onSelect={(event) => event.preventDefault()}
              >
                <span className={s.box} aria-hidden="true">
                  <Check size={12} strokeWidth={3.5} />
                </span>
                {label}
                <span className={s.count}>
                  {count.toLocaleString('en')}
                  <span className="sr-only"> {count === 1 ? 'library' : 'libraries'}</span>
                </span>
              </Menu.CheckboxItem>
            )
          })}
        </Menu.Content>
      </Menu.Root>
    </div>
  )
}
