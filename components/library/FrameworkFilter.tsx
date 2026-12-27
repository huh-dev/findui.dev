import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import type { Choices } from '@/lib/catalog/browse'
import { Count } from './Count'
import s from './filters.module.css'
import { FrameworkLogo } from './FrameworkLogo'
import f from './framework-filter.module.css'

type Family = Choices['framework'][number]
type Props = { choices: readonly Family[]; chosen: string; onChoose: (framework: string) => void }

/** The family that has to be open to see what is chosen. Empty when it has only one framework. */
const familyOf = (choices: readonly Family[], chosen: string) => choices.find(({ value, more }) => more.length > 0 && [value, ...more.map((one) => one.value)].includes(chosen))?.value ?? ''

/** One framework to choose. Those that share its libraries, such as Next.js under React, fold out below it. */
export function FrameworkFilter({ choices, chosen, onChoose }: Props) {
  const id = useId()
  const [open, setOpen] = useState(() => familyOf(choices, chosen))
  const [seen, setSeen] = useState(chosen)

  // Also when it was chosen by a link or the back button.
  if (chosen !== seen) {
    setSeen(chosen)
    setOpen(familyOf(choices, chosen) || open)
  }

  const choice = ({ value, label, count }: Pick<Family, 'value' | 'label' | 'count'>, showCount = true) => (
    <label>
      <input type="radio" name="framework" value={value} checked={value === chosen} disabled={count === 0 && value !== chosen} onChange={() => onChoose(value)} />
      <span>{label}</span>
      {showCount && <Count count={count} />}
    </label>
  )

  return (
    <fieldset className={s.group}>
      <legend>Framework</legend>
      {choices.map((family) => {
        const { value, label, more } = family
        if (more.length === 0) return <div key={value}>{choice(family)}</div>
        const list = `${id}-${value}`
        // The same number on every line says nothing new.
        const countsDiffer = more.some((one) => one.count !== family.count)
        return (
          <div key={value} className={f.family} data-open={open === value}>
            <div className={f.row}>
              {choice(family)}
              <button type="button" aria-expanded={open === value} aria-controls={list} aria-label={`Built on ${label}: ${more.map((one) => one.label).join(', ')}`} onClick={() => setOpen(open === value ? '' : value)}>
                {more.map((one) => (
                  <FrameworkLogo key={one.value} framework={one.value} chosen={one.value === chosen} />
                ))}
                <ChevronDown aria-hidden size={14} />
              </button>
            </div>
            <div id={list} className={f.more}>
              <div>
                {more.map((one) => (
                  <div key={one.value}>{choice(one, countsDiffer)}</div>
                ))}
              </div>
            </div>
          </div>
        )
      })}
    </fieldset>
  )
}
