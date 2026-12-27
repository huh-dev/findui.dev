import type { Metadata } from 'next'
import { TopBar } from '@/components/characters/TopBar'
import { AgentGroup } from '@/components/docs/AgentGroup'
import { CatalogGroup } from '@/components/docs/CatalogGroup'
import { Contents } from '@/components/docs/Contents'
import s from '@/components/docs/docs.module.css'
import { DocsShell } from '@/components/docs/DocsShell'
import { Masthead } from '@/components/docs/Masthead'
import { ProjectGroup } from '@/components/docs/ProjectGroup'
import { Footer } from '@/components/footer/Footer'
import { pageMetadata } from '@/lib/seo'

const description = 'Let your coding agent find the UI library that fits your framework.'

export const metadata: Metadata = pageMetadata({
  title: 'Docs: let your coding agent pick a UI library',
  description: 'Install the findui skill or copy the prompt, say what design you want, and your coding agent finds the UI library that fits your framework.',
  path: '/docs',
})

export default function DocsPage() {
  return (
    <DocsShell>
      <TopBar current="docs" />
      <main id="main" className={s.main}>
        <Masthead lede={description} />
        <div className={s.columns}>
          <Contents />
          <div>
            <AgentGroup />
            <CatalogGroup />
            <ProjectGroup />
          </div>
        </div>
      </main>
      <Footer />
    </DocsShell>
  )
}
