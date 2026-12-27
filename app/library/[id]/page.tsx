import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Fragment } from 'react'
import { CodeBlock } from '@/components/characters/CodeBlock'
import shell from '@/components/characters/shell.module.css'
import { TopBar } from '@/components/characters/TopBar'
import { Facts } from '@/components/docs/Section'
import { Footer } from '@/components/footer/Footer'
import s from '@/components/library/library.module.css'
import { LibraryCard } from '@/components/library/LibraryCard'
import { MostUsed } from '@/components/library/MostUsed'
import { Picture } from '@/components/library/Picture'
import { getLibraryPage, type Group } from '@/lib/catalog/browse'
import { libraryAddress, NEEDS } from '@/lib/catalog/filters'

/** How the catalog says that the install line is for one of several frameworks. */
const OWN_PACKAGE = 'The package for your framework'

const inWords = new Intl.ListFormat('en')
const partName = (part: string) => NEEDS.find(({ value }) => value === part)?.label ?? 'Buttons and basics'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getLibraryPage((await params).id)
  if (!found) return { title: 'No library here' }
  const { name, fit, groups } = found.library
  return { title: name, description: `${fit}. A UI library for ${inWords.format(groups.flatMap(({ frameworks }) => frameworks.map(({ id, name }) => (id === 'html' ? 'any website' : name))))}.` }
}

function WorksWith({ groups }: { groups: readonly Group[] }) {
  return (
    <ul>
      {groups.map(({ id, frameworks }) => (
        <li key={id}>
          {frameworks.map((framework, i) => (
            <Fragment key={framework.id}>
              {i > 0 && ', '}
              <Link href={libraryAddress({ framework: framework.id })}>{framework.name}</Link>
            </Fragment>
          ))}
        </li>
      ))}
    </ul>
  )
}

export default async function LibraryPage({ params }: Props) {
  const found = await getLibraryPage((await params).id)
  if (!found) notFound()
  const { library, mostUsed, similar, more } = found
  const { name, fit, groups, pictures, needs, price, covers, style, skip, install, site } = library
  const [cover, ...others] = pictures
  const needed = needs.filter((need) => need !== OWN_PACKAGE)
  const first = groups[0]?.frameworks[0]
  return (
    <div className={shell.page}>
      <TopBar current="library" />
      <main id="main" className={s.main}>
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol>
            <li>
              <Link href="/library">Library</Link>
            </li>
            {first && (
              <li>
                <Link href={libraryAddress({ framework: first.id })}>{first.name}</Link>
              </li>
            )}
            <li aria-current="page">{name}</li>
          </ol>
        </nav>
        <div className={s.library}>
          {cover && (
            <div className={s.pictures}>
              <Picture picture={cover} name={name} alt={`Parts from ${name}`} sizes="(min-width: 860px) 565px, 100vw" />
              {others.map((picture, i) => (
                <Picture key={picture.light ?? picture.dark} picture={picture} name={name} alt={`More parts from ${name}, ${i + 1}`} sizes="(min-width: 860px) 276px, 50vw" />
              ))}
            </div>
          )}
          <div className={s.intro}>
            <h1>
              {name}
              {mostUsed && <MostUsed />}
            </h1>
            <p>{fit}</p>
            <a className={s.website} href={`https://${site}`} target="_blank" rel="noreferrer">
              Open the website
              <span className="sr-only"> of {name}, opens in a new tab</span>
            </a>
          </div>
          <div className={s.about}>
            <Facts
              rows={[
                ['Works with', <WorksWith key="works" groups={groups} />, 'works'],
                ['Price', price, 'price'],
                ...(needed.length > 0 ? [['You need', needed.join(', '), 'needs'] as const] : []),
                ...(covers.length > 0 ? [['Has', covers.map(partName).join(', '), 'has'] as const] : []),
                ['Looks', style, 'looks'],
                ['Not for', skip, 'skip'],
              ]}
            />
            <CodeBlock code={install} label={`the install command for ${name}`} />
            {needed.length < needs.length && <p className={s.note}>Each framework has its own package.</p>}
          </div>
        </div>
        {similar.length > 0 && (
          <section aria-labelledby="similar">
            <div className={s.head}>
              <h2 id="similar">Similar libraries</h2>
              <Link href={libraryAddress(more)}>
                See all<span className="sr-only"> similar libraries</span>
              </Link>
            </div>
            <ul className={s.similar}>
              {similar.map((one) => (
                <LibraryCard key={one.id} library={one} />
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
