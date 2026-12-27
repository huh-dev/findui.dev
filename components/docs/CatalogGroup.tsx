import Link from 'next/link'
import { getCatalog } from '@/lib/catalog'
import { LOOKS } from '@/lib/catalog/design'
import type { Framework } from '@/lib/catalog/schema'
import { hasDatabase } from '@/lib/db'
import { Facts, Group, Section } from './Section'

/** The same meanings as in prompts/fill-catalog.md. */
const LOOK_MEANS: Record<(typeof LOOKS)[number], string> = {
  minimal: 'Few colors, thin borders, nothing extra',
  soft: 'Large corners, gentle shadows, light surfaces',
  sharp: 'Square corners, hard lines, strong contrast',
  dense: 'Small controls and much information on one screen',
  playful: 'Friendly shapes, surprises, bouncy details',
  colorful: 'Several strong colors at once',
  bold: 'Large type and strong contrast, made to be noticed',
  glossy: 'Gradients, glow, glass or depth',
  editorial: 'Type and white space lead, like a magazine',
  corporate: 'Familiar and businesslike',
  native: 'Looks like the platform itself, such as iOS or Material',
}

const MOBILE: readonly string[] = ['ios', 'android']
const DESKTOP: readonly string[] = ['macos', 'windows', 'linux']

const madeFor = ({ platforms }: Framework) => {
  if (platforms.every((one) => one === 'web')) return 'Websites'
  if (platforms.every((one) => MOBILE.includes(one))) return 'Mobile'
  if (platforms.every((one) => DESKTOP.includes(one))) return 'Desktop'
  return 'More than one'
}

/** The framework ids by what they are made for. Null without a database, because then nobody knows them. */
async function getFrameworkIds() {
  if (!hasDatabase()) return null
  const { frameworks } = await getCatalog()
  return ['Websites', 'Mobile', 'Desktop', 'More than one']
    .map((title) => ({ title, ids: frameworks.filter((framework) => madeFor(framework) === title).map(({ id }) => id) }))
    .filter(({ ids }) => ids.length > 0)
}

/** What the catalog holds. It never lists the libraries themselves: those are on /library. */
export async function CatalogGroup() {
  const frameworkIds = await getFrameworkIds()
  return (
    <Group id="catalog" kind="code" name="Mia">
      <Section
        id="frameworks"
        example={
          frameworkIds && (
            <Facts
              rows={frameworkIds.map(({ title, ids }) => [title, <code key={title}>{ids.join(', ')}</code>, title] as const)}
            />
          )
        }
      >
        <p>The catalog has UI libraries for websites, mobile apps and desktop apps. Each framework has an id, which your agent uses to ask for its libraries.</p>
        <p>
          Some frameworks are based on another one. A project in <code>nextjs</code> also gets the libraries for <code>react</code>, and those for <code>html</code>, which work on any website.
        </p>
        <p>
          You can see the libraries for each framework in the <Link href="/library">library</Link>.
        </p>
      </Section>
      <Section
        id="entry"
        example={
          <Facts
            rows={[
              [<code key="fit">fit</code>, 'What it is best at', 'fit'],
              [<code key="needs">needs</code>, 'What your project must have, such as React 19', 'needs'],
              [<code key="skip">skip</code>, 'When to choose something else', 'skip'],
              [<code key="price">price</code>, 'What it costs, and what is free', 'price'],
              [<code key="role">role</code>, 'A foundation can carry a whole product. An addition sits on top of one', 'role'],
              [<code key="covers">covers</code>, 'The kinds of parts it has, such as forms, tables or charts', 'covers'],
              [<code key="mostUsed">mostUsed</code>, 'Whether it is one of the most used in this framework', 'mostUsed'],
              [<code key="install">install</code>, 'The first command', 'install'],
              [<code key="check">check</code>, 'How to see that the install worked', 'check'],
            ]}
          />
        }
      >
        <p>Every library answers the same questions, so your agent can compare them fairly. That includes when not to use it.</p>
        <p>Prices and versions change, and the catalog can be behind. The skill checks its finalists on their own websites before it shows them to you.</p>
      </Section>
      <Section id="design" example={<Facts rows={LOOKS.map((look) => [<code key={look}>{look}</code>, LOOK_MEANS[look], look] as const)} />}>
        <p>The catalog describes how each library looks with up to three words, such as minimal or playful. You can use them when you tell your agent what you want.</p>
        <p>Three more fields say how it behaves:</p>
        <Facts
          rows={[
            [<code key="finish">finish</code>, 'unstyled has no look, neutral is a plain base, finished looks complete', 'finish'],
            [<code key="restyle">restyle</code>, 'How well it takes on your own look: easy, some or hard', 'restyle'],
            [<code key="motion">motion</code>, 'How much it moves: none, subtle or lots', 'motion'],
          ]}
        />
      </Section>
    </Group>
  )
}
