import Link from 'next/link'
import { CodeBlock } from '@/components/characters/CodeBlock'
import { LIBRARIES, libraryPrompt } from '@/lib/libraries'
import { SKILL_COMMAND } from '@/lib/skill'
import s from './docs.module.css'
import { Facts, Group, Pair, Section } from './Section'

const REQUEST = `Find a UI library for the admin part of this project.

It needs large tables, filters and date ranges.
It should feel calm and compact, like Linear.
Our colors and type are in DESIGN.md.
It has to be free.`

/** How people use findui with their agent. What it says about the skill comes from skills/findui/SKILL.md. */
export function AgentGroup() {
  return (
    <Group id="agent" kind="design" name="Ada">
      <Section id="start" example={<CodeBlock tall code={libraryPrompt().trim()} label="the prompt" />}>
        <p>Open your project in your coding agent and paste this prompt. Add a line about what you are building, so the agent has more to go on.</p>
        <p>The prompt has {LIBRARIES.length} libraries in it, mostly for React. For other frameworks it sends the agent to the catalog.</p>
      </Section>
      <Section id="skill" example={<CodeBlock code={SKILL_COMMAND} label="the install command" />}>
        <p>With the skill you do not need to paste anything. Your agent uses it when you ask for a UI library, or start an interface without one.</p>
        <p>The skill always chooses from the whole catalog, and it matches the design you want as well as your framework.</p>
        <p>
          Run the command in your project. Add <code className={s.whole}>-g</code> to have it in all your projects, and run <code>npx skills update findui</code> to get the newest version.
        </p>
      </Section>
      <Section id="describe" example={<CodeBlock code={REQUEST} label="the example request" />}>
        <p>You can ask in your own words. The pick gets better when you mention:</p>
        <Facts
          rows={[
            ['Task', 'What the interface must have, such as tables, charts or a chat', 'task'],
            ['Reference', 'A screenshot, a website or an app it should feel like', 'reference'],
            ['Style guide', 'Colors, type and rules that are already decided', 'guide'],
            ['Limits', 'Your budget, or things you do not want to add', 'limits'],
          ]}
        />
      </Section>
      <Section
        id="picks"
        example={
          <Facts
            rows={[
              ['1. Task', 'It has the parts that are hard to build, such as a data table', 'task'],
              ['2. Look', 'Its style and pictures match the design you want', 'look'],
              ['3. Distance', 'Little has to change before it looks right', 'distance'],
              ['4. Cost', 'The price, the setup and what else it adds to your project', 'cost'],
            ]}
          />
        }
      >
        <p>The agent reads your project first: the framework and its version, the styling, and any UI library in place. It removes every library that cannot work there or is not meant for your task.</p>
        <p>The skill then ranks the rest in this order. The prompt is simpler: it compares what each library needs, what it is good at and when to skip it.</p>
      </Section>
      <Pair>
        <Section id="in-place">
          <p>The agent tells you before it adds another one. Two complete libraries give you two kinds of buttons and more to maintain.</p>
          <p>The skill keeps the one you have and looks for an addition that fills the gap, such as charts. If you want to replace it, say so.</p>
        </Section>
        <Section id="approve">
          <p>The agent names its pick, the reason and the price, and waits for your yes. The skill can also show up to two real alternatives, and the downside of each.</p>
          <p>If you tell the skill to choose and go on, it installs a free library without asking. It still asks when the pick costs money.</p>
        </Section>
      </Pair>
      <Section id="after">
        <p>The agent follows the setup steps on the library’s own website, then checks in your project that the library works.</p>
        <p>
          The skill also puts your colors, corners and type into the library’s theme. It can add a line to your <code>AGENTS.md</code> or <code>CLAUDE.md</code>, so the next agent uses the same library.
        </p>
      </Section>
      <Section id="trouble">
        <Facts
          wide
          rows={[
            ['The agent cannot open the catalog', 'Allow it to use the network and to reach findui.dev. Some agents block this until you say yes.', 'network'],
            [
              'The catalog gives a 404',
              <>
                The framework id is not in the catalog. Find the right one under <a href="#frameworks">Frameworks</a>. If yours is a web framework that is not there, use <code>html</code>.
              </>,
              '404',
            ],
            ['The agent does not use the skill', 'Ask for it by name: “Use the findui skill”. If that does not help, start a new session so the agent loads it.', 'unused'],
            ['Nothing fits', 'The skill says so. It may suggest a library from outside findui, but waits for your yes before it installs it.', 'nothing'],
            [
              'You do not like the pick',
              <>
                Say what is wrong with it and ask for another. You can also choose one in the <Link href="/library">library</Link> and give the agent its name.
              </>,
              'dislike',
            ],
          ]}
        />
      </Section>
    </Group>
  )
}
