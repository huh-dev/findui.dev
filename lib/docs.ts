export const GROUPS = [
  { id: 'agent', title: 'Use your agent' },
  { id: 'catalog', title: 'The catalog' },
  { id: 'project', title: 'Help and license' },
] as const
export type GroupId = (typeof GROUPS)[number]['id']

export type Topic = {
  id: string
  group: GroupId
  title: string
  /** What people may type when they look for this. The text of the section itself is searched too. */
  words: string
}

/** Everything on the docs page, in the order it is shown. The id is also the anchor. */
export const TOPICS: readonly Topic[] = [
  { id: 'start', group: 'agent', title: 'Quick start', words: 'prompt copy paste ai claude cursor codex install' },
  { id: 'skill', group: 'agent', title: 'Install the skill', words: 'skills add update npx claude cursor codex prompt' },
  { id: 'connect', group: 'agent', title: 'Connect with MCP', words: 'mcp server connector chat app claude code remote address url tools' },
  { id: 'describe', group: 'agent', title: 'Say what you want', words: 'design look style reference screenshot brand example' },
  { id: 'picks', group: 'agent', title: 'How it picks', words: 'choose recommend match stack styling' },
  { id: 'in-place', group: 'agent', title: 'If you have a library', words: 'existing already replace migrate switch second' },
  { id: 'approve', group: 'agent', title: 'Before it installs', words: 'price cost approve confirm check options pictures change again just find one for me fast' },
  { id: 'after', group: 'agent', title: 'After the install', words: 'theme tokens setup works agents.md components page preview overview storybook' },
  { id: 'trouble', group: 'agent', title: 'Fix a problem', words: 'wrong error broken 404 offline network' },
  { id: 'frameworks', group: 'catalog', title: 'Frameworks', words: 'react next vue svelte html mobile desktop without id' },
  { id: 'entry', group: 'catalog', title: 'What each library says', words: 'fields needs price skip role' },
  { id: 'design', group: 'catalog', title: 'Design words', words: 'looks finish restyle motion style theme' },
  { id: 'suggest', group: 'project', title: 'Suggest a library', words: 'add contribute missing submit' },
  { id: 'license', group: 'project', title: 'License', words: 'licence commercial' },
  { id: 'help', group: 'project', title: 'Get help', words: 'contact support bug' },
]

/** The topics that match, best first. `textOf` gives the text of a section. */
export function findTopics(query: string, textOf: (id: string) => string): readonly Topic[] {
  const said = query.trim().toLowerCase()
  if (!said) return TOPICS
  const parts = said.split(/\s+/)
  const score = ({ id, title, words }: Topic) => {
    const name = title.toLowerCase()
    if (name.startsWith(said)) return 4
    if (name.includes(said)) return 3
    if (parts.every((part) => `${name} ${words}`.includes(part))) return 2
    const text = `${name} ${words} ${textOf(id).toLowerCase()}`
    return parts.every((part) => text.includes(part)) ? 1 : 0
  }
  return TOPICS.map((topic) => ({ topic, points: score(topic) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points)
    .map(({ topic }) => topic)
}
