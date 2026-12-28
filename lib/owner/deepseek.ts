import 'server-only'
import { Problem } from './problem'

/** The cheap one, and the only one that can also look at pictures. */
const MODEL = 'deepseek-flash'
const MOST_TIME = 180_000
/** An answer takes about 700. */
const MOST_TOKENS = 6000

export type Part = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }
export type Message = { role: 'system' | 'user' | 'assistant'; content: string | Part[] }

const SAID: Readonly<Record<number, string>> = {
  401: 'DeepSeek did not accept the key. Check DEEPSEEK_API_KEY on the server.',
  402: 'There is no credit left at DeepSeek. Add some, then try again.',
  429: 'DeepSeek is busy. Try again in a minute.',
}

/** Asks for one JSON object. The answer can be blank when the model lost its way, so it gets a second chance. */
export async function askForJson(messages: readonly Message[], signal: AbortSignal): Promise<Record<string, unknown>> {
  const key = process.env.DEEPSEEK_API_KEY
  if (!key) throw new Problem('DEEPSEEK_API_KEY is not set on the server.')
  for (let left = 2; left > 0; left--) {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      // Thinking took anything from ten seconds to two minutes, and the fields were no better for it.
      body: JSON.stringify({ model: MODEL, messages, response_format: { type: 'json_object' }, thinking: { type: 'disabled' }, max_tokens: MOST_TOKENS }),
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(MOST_TIME)]),
    })
    if (!response.ok) {
      console.error('DeepSeek answered', response.status, (await response.text()).slice(0, 500))
      throw new Problem(SAID[response.status] ?? 'DeepSeek did not answer. Try again in a minute.')
    }
    const { choices, usage } = (await response.json()) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } }
    console.info(`DeepSeek: ${usage?.prompt_tokens} tokens in, ${usage?.completion_tokens} out`)
    try {
      const answer: unknown = JSON.parse(choices?.[0]?.message?.content ?? '')
      if (typeof answer === 'object' && answer !== null && !Array.isArray(answer)) return { ...answer }
    } catch {
      // Not JSON, so it is asked again.
    }
  }
  throw new Problem('DeepSeek gave an answer that could not be read. Try again.')
}
