'use client'

import { Check, CircleAlert, Link2 } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { Choices, Listed } from '@/lib/catalog/browse'
import type { Step } from '@/lib/owner/types'
import r from '../results.module.css'
import s from './add.module.css'
import { Details, EditText } from './Details'
import { Pictures, Preview } from './Pictures'
import { useAddLibrary } from './use-add-library'

const STEPS: Readonly<Record<Step, string>> = {
  open: 'Reading the site',
  facts: 'Filling in the details',
  pictures: 'Taking pictures in light and dark. This can take two minutes',
  look: 'Looking at the pictures',
}

type Props = {
  open: boolean
  frameworks: Choices['framework']
  onAdded: (library: Listed) => void
}

/** Paste a link, check what was found and put it in the library. Only the owner gets this. It stays there while it is closed, so reading goes on. */
export default function AddPanel({ open, frameworks, onAdded }: Props) {
  const { url, setUrl, stage, read, clear, change, setPictures, add } = useAddLibrary(onAdded)
  const [all, setAll] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const reading = stage.name === 'reading'
  const ready = stage.name === 'ready' ? stage : null
  const draft = reading ? stage.draft : ready?.draft
  const names = frameworks.flatMap(({ more, ...family }) => [family, ...more])
  const cover = ready?.pictures[0]

  useEffect(() => {
    if (open) field.current?.focus({ preventScroll: true })
  }, [open])

  const start = (again = false) => {
    setAll(false)
    void read(again)
  }
  const reset = () => {
    clear()
    // The button that was pressed is gone, and with the details closed the field can be above the screen.
    field.current?.focus()
  }

  return (
    <div className={s.fold} data-open={open} inert={!open}>
      <section className={s.clip} aria-label="Add a library">
        <div className={s.panel}>
          <div className={s.ask}>
            <label className={s.field}>
              <Link2 size={16} aria-hidden="true" />
              <span className="sr-only">Link to the website of the library</span>
              <input
                ref={field}
                type="url"
                inputMode="url"
                value={url}
                readOnly={reading}
                onChange={(event) => setUrl(event.target.value)}
                // The filters around it are a form of their own.
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return
                  event.preventDefault()
                  if (!reading) start()
                }}
                placeholder="Paste a link to its website"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            {reading ? (
              <button type="button" className={s.quiet} onClick={reset}>
                Stop
              </button>
            ) : (
              <button type="button" className={ready ? s.quiet : s.main} disabled={!url.trim() || ready?.saving} onClick={() => start()}>
                Read the site
              </button>
            )}
          </div>

          <div role="status">
            {reading && (
              <p className={s.say}>
                <span className={s.spinner} aria-hidden="true" />
                {STEPS[stage.step]}
              </p>
            )}
            {stage.name === 'failed' && (
              <p className={s.say} data-bad>
                <CircleAlert size={16} aria-hidden="true" />
                {stage.message}
              </p>
            )}
            {stage.name === 'known' && (
              <p className={s.say}>
                <Check size={16} aria-hidden="true" />
                <span>
                  {stage.title} is already in the library. <Link href={`/library/${stage.id}`}>Open its page</Link>
                  {stage.fixed ? '. It is one of the picked ones, which only change in the code.' : ' or '}
                  {!stage.fixed && (
                    <button type="button" className={s.link} onClick={() => start(true)}>
                      read the site again
                    </button>
                  )}
                  {!stage.fixed && ' to update it.'}
                </span>
              </p>
            )}
            {ready?.warnings.map((warning) => (
              <p key={warning} className={s.say}>
                <CircleAlert size={16} aria-hidden="true" />
                {warning}
              </p>
            ))}
          </div>

          {(reading || ready) && (
            <div className={s.draft} aria-busy={reading}>
              {cover ? <Preview picture={cover} alt="" className={s.cover} /> : <span className={`${s.cover} ${s.blank}`} data-waiting={reading} />}
              <div>
                {ready ? (
                  <>
                    <EditText className={s.name} label="Name" value={ready.draft.name} most={40} note={ready.notes.name} onChange={(value) => change('name', value)} />
                    <EditText label="What it is best at" value={ready.draft.fit} most={60} note={ready.notes.fit} onChange={(value) => change('fit', value)} />
                  </>
                ) : draft ? (
                  <>
                    <p className={s.name}>{draft.name}</p>
                    <p>{draft.fit}</p>
                  </>
                ) : (
                  <>
                    <span className={s.blank} data-waiting />
                    <span className={s.blank} data-waiting />
                  </>
                )}
              </div>
              <p className={r.side}>
                {draft ? (
                  <>
                    <strong>{draft.price}</strong>
                    <span>{names.filter(({ value }) => draft.frameworks.includes(value)).map(({ label }) => label).join(', ')}</span>
                  </>
                ) : (
                  <span className={s.blank} data-waiting />
                )}
              </p>
            </div>
          )}

          {ready && (
            <>
              <div id="library-details" hidden={!all}>
                <Pictures pictures={ready.pictures} onChange={setPictures} />
                <Details key={ready.draft.id} draft={ready.draft} notes={ready.notes} frameworks={frameworks} onChange={change} />
              </div>
              {ready.problems.map((problem) => (
                <p key={problem} role="alert" className={s.say} data-bad>
                  <CircleAlert size={16} aria-hidden="true" />
                  {problem}
                </p>
              ))}
              <div className={s.foot}>
                <button type="button" className={s.link} aria-expanded={all} aria-controls="library-details" onClick={() => setAll(!all)}>
                  {all ? 'Show less' : 'Check all the details'}
                </button>
                <button type="button" className={s.quiet} disabled={ready.saving} onClick={reset}>
                  Discard
                </button>
                <button type="button" className={s.main} disabled={ready.saving} onClick={() => void add().then((done) => setAll(!done))}>
                  {ready.saving ? 'Adding' : 'Add to the library'}
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
