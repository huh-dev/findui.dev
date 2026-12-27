import { Count } from './Count'
import s from './filters.module.css'

type Props<Value extends string> = {
  /** What it is called in the address. */
  name: string
  title: string
  choices: readonly { value: Value; label: string; count: number }[]
  chosen: readonly Value[]
  onChoose: (value: Value) => void
}

/** One question in the filters where you can take several answers. */
export function FilterGroup<Value extends string>({ name, title, choices, chosen, onChoose }: Props<Value>) {
  return (
    <fieldset className={s.group}>
      <legend>{title}</legend>
      {choices.map(({ value, label, count }) => {
        const checked = chosen.includes(value)
        return (
          <label key={value}>
            <input type="checkbox" name={name} value={value} checked={checked} disabled={count === 0 && !checked} onChange={() => onChoose(value)} />
            <span>{label}</span>
            <Count count={count} />
          </label>
        )
      })}
    </fieldset>
  )
}
