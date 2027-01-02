import Link from 'next/link'
import { CodeBlock } from '@/components/characters/CodeBlock'
import { MCP_URL } from '@/lib/seo'
import { ONCE_PROMPT, SKILL_COMMAND } from '@/lib/skill'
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
      <Section id="start" example={<CodeBlock tall code={ONCE_PROMPT} label="the prompt" counts="prompt" />}>
        <p>Open your project in your coding agent and paste this prompt. Add a line about what you are building, so the agent has more to go on.</p>
        <p>It sends the agent to the catalog on findui.dev, so there is nothing to install. The agent needs to be able to use the network.</p>
      </Section>
      <Section id="skill" example={<CodeBlock code={SKILL_COMMAND} label="the install command" counts="command" />}>
        <p>With the skill you do not need to paste anything. Your agent uses it when you ask for a UI library, or start an interface without one.</p>
        <p>It chooses the same way as the prompt, with more help for reading designs from screenshots, websites, Figma files and documents.</p>
        <p>
          Run the command in your project. Add <code className={s.whole}>-g</code> to have it in all your projects, and run <code>npx skills update findui</code> to get the newest version. Your agent tells you when there is one.
        </p>
      </Section>
      <Section
        id="connect"
        example={
          <>
            <CodeBlock code={MCP_URL} label="the address of the MCP server" />
            <CodeBlock code={`claude mcp add --transport http findui ${MCP_URL}`} label="the command for Claude Code" />
          </>
        }
      >
        <p>Use this when your agent cannot run commands, such as in a chat app. Add findui as a custom connector or a remote MCP server with this address. There is no sign-in.</p>
        <p>In Claude Code, run the second line instead.</p>
        <p>Your agent can then search the catalog and look at pictures of the libraries. It can only read, and it shows you the options before anything is installed.</p>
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
        <p>Then it ranks the rest in this order.</p>
      </Section>
      <Pair>
        <Section id="in-place">
          <p>The agent does not add a second one. Two complete libraries give you two kinds of buttons and more to maintain.</p>
          <p>It keeps the one you have and looks for an addition that fills the gap, such as charts. If you want to replace it, say so.</p>
        </Section>
        <Section id="approve">
          <p>The agent shows its pick and up to two real alternatives, with the reason, the price and the downside. Each one links to its page here, so you can look at pictures first, and one more link shows them next to each other.</p>
          <p>Nothing is installed before your yes. Not quite right? Say what you would change, such as “softer” or “with charts”, and it searches again.</p>
          <p>In a hurry? Say “just find one for me”, and the agent chooses and installs it right away. It still asks if the library costs money or replaces one you already use.</p>
        </Section>
      </Pair>
      <Section id="after">
        <p>The agent follows the setup steps on the library’s own website, then checks in your project that the library works.</p>
        <p>
          It also puts your colors, corners and type into the library’s theme. At the end it names the library and the components page, so you can note them in your <code>AGENTS.md</code> or <code>CLAUDE.md</code> for the next agent.
        </p>
        <p>Last, it adds a page to your project at <code>/components</code>, where you see every component you now have, in your own colors and type. The page is for you and your team, so it stays out of production. In an app it is a screen that only opens in development.</p>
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
            ['Nothing fits', 'The agent says so. It may suggest a library from outside findui, but waits for your yes before it installs it.', 'nothing'],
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
