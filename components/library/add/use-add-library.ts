import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { Listed } from '@/lib/catalog/browse'
import { sortProblems, type Draft, type DraftPicture, type Field, type Notes, type ReadEvent, type Step } from '@/lib/owner/types'

type Ready = { draft: Draft; pictures: readonly DraftPicture[]; notes: Notes; warnings: readonly string[] }

export type Stage =
  | { name: 'empty' }
  | { name: 'reading'; step: Step; draft: Draft | null }
  | ({ name: 'ready'; saving: boolean; problems: readonly string[] } & Ready)
  | { name: 'known'; id: string; title: string; fixed: boolean }
  | { name: 'failed'; message: string }

const EMPTY: Stage = { name: 'empty' }
const NO_ANSWER = 'The connection to findui was lost. Try again.'

async function* readLines(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let rest = ''
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    const lines = (rest + decoder.decode(part.value, { stream: true })).split('\n')
    rest = lines.pop() ?? ''
    // An empty line only keeps the connection open.
    for (const line of lines) if (line) yield JSON.parse(line) as ReadEvent
  }
}

const readErrors = async (response: Response) => {
  const { errors } = (await response.json().catch(() => ({}))) as { errors?: string[] }
  // The cookie is gone, or there is a new key.
  if (response.status === 404) return ['This device can no longer add libraries. Open your private link again.']
  return errors ?? ['The server did not answer as expected. Try again.']
}

/** From a link to a library in the catalog. `onAdded` gets it the way the list shows it. */
export function useAddLibrary(onAdded: (library: Listed) => void) {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [stage, setStage] = useState<Stage>(EMPTY)
  const request = useRef<AbortController>(null)

  useEffect(() => () => request.current?.abort(), [])

  const read = async (again = false) => {
    if (!url.trim()) return
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const show = (next: Stage) => {
      if (request.current === controller) setStage(next)
    }
    show({ name: 'reading', step: 'open', draft: null })
    try {
      const response = await fetch('/api/owner/read', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url, again }),
        signal: controller.signal,
      })
      if (!response.ok || !response.body) return show({ name: 'failed', message: (await readErrors(response)).join(' ') })
      let step: Step = 'open'
      let draft: Draft | null = null
      let finished = false
      for await (const event of readLines(response.body)) {
        if (event.type === 'step') step = event.step
        if (event.type === 'facts') draft = event.draft
        if (event.type === 'step' || event.type === 'facts') {
          show({ name: 'reading', step, draft })
          continue
        }
        finished = true
        if (event.type === 'known') show({ name: 'known', id: event.id, title: event.name, fixed: event.fixed })
        if (event.type === 'failed') show({ name: 'failed', message: event.message })
        if (event.type === 'ready') show({ name: 'ready', saving: false, problems: [], draft: event.draft, pictures: event.pictures, notes: event.notes, warnings: event.warnings })
      }
      if (!finished) show({ name: 'failed', message: NO_ANSWER })
    } catch {
      show({ name: 'failed', message: NO_ANSWER })
    }
  }

  const clear = () => {
    const { current } = request
    // First, so the answer of the old request is not shown any more.
    request.current = null
    current?.abort()
    setStage(EMPTY)
  }

  const change = <Name extends Field>(field: Name, value: Draft[Name]) =>
    setStage((now) => (now.name === 'ready' ? { ...now, draft: { ...now.draft, [field]: value }, notes: { ...now.notes, [field]: undefined } } : now))

  const setPictures = (pictures: readonly DraftPicture[]) => setStage((now) => (now.name === 'ready' ? { ...now, pictures } : now))

  /** Whether it is in. */
  const add = async () => {
    if (stage.name !== 'ready' || stage.saving) return false
    const { draft, pictures } = stage
    setStage({ ...stage, saving: true, problems: [] })
    const fail = (errors: readonly string[]) => {
      const { notes, others } = sortProblems(errors)
      setStage({ ...stage, saving: false, notes: { ...stage.notes, ...notes }, problems: others.length > 0 ? others : ['Some fields need a change first.'] })
      return false
    }
    try {
      const response = await fetch('/api/owner/libraries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ library: draft, pictures }) })
      if (!response.ok) return fail(await readErrors(response))
      onAdded((await response.json()) as Listed)
      setUrl('')
      clear()
      router.refresh()
      return true
    } catch {
      return fail([NO_ANSWER])
    }
  }

  return { url, setUrl, stage, read, clear, change, setPictures, add }
}
