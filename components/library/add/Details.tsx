import { CircleAlert } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import type { Choices } from '@/lib/catalog/browse'
import { COVERS, FINISHES, MOTIONS, RESTYLES, ROLES } from '@/lib/catalog/design'
import { LOOK_CHOICES, NEEDS } from '@/lib/catalog/filters'
import type { Draft, Field, Notes } from '@/lib/owner/types'
import f from '../filters.module.css'
import s from './add.module.css'

type Option<Value extends string = string> = { value: Value; label: string }

const COVER_OPTIONS = COVERS.map((value) => ({ value, label: NEEDS.find((need) => need.value === value)?.label ?? 'Buttons and basics' }))
const name = <Value extends string>(values: readonly Value[], labels: Readonly<Record<Value, string>>): Option<Value>[] => values.map((value) => ({ value, label: labels[value] }))
const ROLE_OPTIONS = name(ROLES, { foundation: 'Complete library', addition: 'Addition to another one' })
const FINISH_OPTIONS = name(FINISHES, { unstyled: 'Unstyled', neutral: 'Plain base', finished: 'Finished look' })
const RESTYLE_OPTIONS = name(RESTYLES, { easy: 'Easy', some: 'Partly', hard: 'Hard' })
const MOTION_OPTIONS = name(MOTIONS, { none: 'None', subtle: 'Subtle', lots: 'Lots' })

const Note = ({ id, children }: { id: string; children?: string }) =>
  children ? (
    <p id={id} className={s.note}>
      <CircleAlert size={14} aria-hidden="true" />
      {children}
    </p>
  ) : null

type TextProps = { label: string; value: string; most: number; placeholder?: string; note?: string; code?: boolean; className?: string; onChange: (value: string) => void }

/** Reads as text until you point at it. It grows with what is in it. */
export function EditText({ label, value, most, placeholder, note, code, className, onChange }: TextProps) {
  const id = useId()
  return (
    <>
      <textarea
        className={`${s.text} ${code ? s.code : ''} ${className ?? ''}`}
        aria-label={label}
        aria-describedby={note ? id : undefined}
        rows={Math.max(1, Math.ceil(value.length / 52))}
        value={value}
        maxLength={most}
        placeholder={placeholder}
        spellCheck={!code}
        onChange={(event) => onChange(event.target.value.replace(/\n/g, ' '))}
        // Every field is one line of text, however long.
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
      />
      <Note id={id}>{note}</Note>
    </>
  )
}

type WordsProps<Value extends string> = {
  label: string
  options: readonly Option<Value>[]
  chosen: readonly Value[]
  /** 1 makes it a question with one answer. */
  most?: number
  note?: string
  onChange: (chosen: Value[]) => void
}

/** The words that are chosen. All the others only show when you want to change them. */
function EditWords<Value extends string>({ label, options, chosen, most = Infinity, note, onChange }: WordsProps<Value>) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const names = options.filter(({ value }) => chosen.includes(value)).map((option) => option.label)
  return (
    <>
      <div className={s.words}>
        <span>{names.join(', ') || 'Nothing chosen'}</span>
        <button type="button" className={s.link} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? 'Done' : 'Change'}
          <span className="sr-only"> {label.toLowerCase()}</span>
        </button>
      </div>
      <Note id={`${id}-note`}>{note}</Note>
      <fieldset id={id} className={`${f.group} ${s.options}`} hidden={!open}>
        <legend className="sr-only">{label}</legend>
        {options.map((option) => {
          const checked = chosen.includes(option.value)
          return (
            <label key={option.value}>
              <input
                type={most === 1 ? 'radio' : 'checkbox'}
                name={most === 1 ? id : undefined}
                checked={checked}
                disabled={!checked && most > 1 && chosen.length >= most}
                onChange={() => onChange(most === 1 ? [option.value] : checked ? chosen.filter((one) => one !== option.value) : [...chosen, option.value])}
              />
              <span>{option.label}</span>
            </label>
          )
        })}
      </fieldset>
    </>
  )
}

const Row = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <dt>{title}</dt>
    <dd>{children}</dd>
  </div>
)

type Props = {
  draft: Draft
  notes: Notes
  frameworks: Choices['framework']
  onChange: <Name extends Field>(field: Name, value: Draft[Name]) => void
}

/** Everything the catalog knows about a library, to check and change. */
export function Details({ draft, notes, frameworks, onChange }: Props) {
  // The needs are a list, but while you type they are one text, or a comma would vanish at once.
  const [needs, setNeeds] = useState(draft.needs.join(', '))
  const families = frameworks.filter(({ value }) => value).flatMap(({ more, ...family }) => [family, ...more])
  const text = (field: 'price' | 'skip' | 'check' | 'install' | 'style', label: string, most: number, code = false) => (
    <EditText label={label} value={draft[field]} most={most} code={code} note={notes[field]} onChange={(value) => onChange(field, value)} />
  )
  const single = <Name extends 'role' | 'finish' | 'restyle' | 'motion'>(field: Name, label: string, options: readonly Option<Draft[Name]>[]) => (
    <EditWords label={label} options={options} chosen={[draft[field]]} most={1} note={notes[field]} onChange={([value]) => value && onChange(field, value)} />
  )
  return (
    <dl className={s.details}>
      <Row title="Made for">
        <EditWords label="Frameworks" options={families} chosen={draft.frameworks} note={notes.frameworks} onChange={(value) => onChange('frameworks', value)} />
      </Row>
      <Row title="Price">{text('price', 'Price', 60)}</Row>
      <Row title="You need">
        <EditText
          label="What it needs, with commas in between"
          value={needs}
          most={240}
          note={notes.needs}
          onChange={(value) => {
            setNeeds(value)
            onChange('needs', value.split(',').map((one) => one.trim()).filter(Boolean))
          }}
        />
      </Row>
      <Row title="Has">
        <EditWords label="What it has" options={COVER_OPTIONS} chosen={draft.covers} note={notes.covers} onChange={(value) => onChange('covers', value)} />
      </Row>
      <Row title="Looks">{text('style', 'How it looks', 140)}</Row>
      <Row title="In words">
        <EditWords label="Looks, at most three" options={LOOK_CHOICES} chosen={draft.looks} most={3} note={notes.looks} onChange={(value) => onChange('looks', value)} />
      </Row>
      <Row title="Not for">{text('skip', 'When to choose something else', 60)}</Row>
      <Row title="Install">{text('install', 'Install command', 200, true)}</Row>
      <Row title="It works when">{text('check', 'How an agent sees that the install worked', 80)}</Row>
      <Row title="Package">
        <EditText label="Name of the package" value={draft.package ?? ''} most={120} placeholder="None" code note={notes.package} onChange={(value) => onChange('package', value || null)} />
      </Row>
      <Row title="Kind">{single('role', 'Kind', ROLE_OPTIONS)}</Row>
      <Row title="Finish">{single('finish', 'Finish', FINISH_OPTIONS)}</Row>
      <Row title="Restyling">{single('restyle', 'Restyling', RESTYLE_OPTIONS)}</Row>
      <Row title="Movement">{single('motion', 'Movement', MOTION_OPTIONS)}</Row>
    </dl>
  )
}
