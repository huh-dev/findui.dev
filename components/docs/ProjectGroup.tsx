import { REPO_URL } from '@/lib/github'
import { Group, Pair, Section } from './Section'

export function ProjectGroup() {
  return (
    <Group id="project" kind="developer" name="Leo">
      <Section id="suggest">
        <p>
          <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">Open an issue</a> with the library’s name, its website and the frameworks it works in. It should have:
        </p>
        <ul>
          <li>UI components, not only icons, fonts, templates or design files</li>
          <li>support for the current major version of its framework</li>
          <li>a release or a commit in the last 12 months</li>
          <li>documentation, and an install that works</li>
        </ul>
      </Section>
      <Pair>
        <Section id="license">
          <p>findui is open source under the MIT license, so you can use it, change it and share it.</p>
          <p>The UI libraries have their own licenses and prices. Check them before you use one in your product.</p>
        </Section>
        <Section id="help">
          <p>
            Found a bug, or something in the catalog that is wrong? <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">Open an issue</a> on GitHub. For a problem with a library itself, ask the people who make it.
          </p>
        </Section>
      </Pair>
    </Group>
  )
}
