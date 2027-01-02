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
import { New } from '@/components/library/New'
import { LastRelease, Problem } from '@/components/library/Health'
import { Picture } from '@/components/library/Picture'
import { JsonLd } from '@/components/JsonLd'
import { getLibraryPage, type Group } from '@/lib/catalog/browse'
import { libraryAddress, NEEDS } from '@/lib/catalog/filters'
import { PICTURE, pictureUrl } from '@/lib/catalog/picture-sizes'
import { pageMetadata, SITE_URL } from '@/lib/seo'

/** How the catalog says that the install line is for one of several frameworks. */
const OWN_PACKAGE = 'The package for your framework'

const inWords = new Intl.ListFormat('en')
const partName = (part: string) => NEEDS.find(({ value }) => value === part)?.label ?? 'Buttons and basics'

/** What people call a library that is made for one thing. */
const KINDS: Readonly<Partial<Record<string, string>>> = { charts: 'chart library', tables: 'table library' }
const MOST_IN_TITLE = 2

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getLibraryPage((await params).id)
  if (!found) return { title: 'No library here' }
  const { id, name, fit, groups, role, covers, price, skip, pictures } = found.library
  const named = groups.map(({ frameworks }) => frameworks.map((framework) => (framework.id === 'html' ? 'any website' : framework.name)))
  const kind = (role === 'addition' && covers.length === 1 && covers[0] && KINDS[covers[0]]) || 'UI library'
  // Next.js and the others that come with React only make the title longer.
  const main = named.flatMap(([first]) => first ?? [])
  const cover = pictures[0]?.light ?? pictures[0]?.dark
  return pageMetadata({
    title: main.length > 0 && main.length <= MOST_IN_TITLE ? `${name}: ${kind} for ${inWords.format(main)}` : `${name}: ${kind}`,
    description: `${fit}. Works with ${inWords.format(named.flat())}. Price: ${price}. Not for: ${skip}.`,
    path: `/library/${id}`,
    ...(cover && { image: { url: pictureUrl(cover), width: PICTURE.width, height: PICTURE.height, alt: `Parts from ${name}` } }),
  })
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
  const { library, mostUsed, isNew, similar, more } = found
  const { name, fit, groups, pictures, needs, price, covers, style, skip, install, site, health } = library
  const [cover, ...others] = pictures
  const needed = needs.filter((need) => need !== OWN_PACKAGE)
  const first = groups[0]?.frameworks[0]
  const crumbs = [{ name: 'Library', path: '/library' }, ...(first ? [{ name: first.name, path: libraryAddress({ framework: first.id }) }] : []), { name, path: `/library/${library.id}` }]
  return (
    <div className={shell.page}>
      <JsonLd data={{ '@type': 'BreadcrumbList', itemListElement: crumbs.map(({ name, path }, i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${path}` })) }} />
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
              {isNew && <New />}
              {mostUsed && <MostUsed />}
            </h1>
            <p>{fit}</p>
            {health?.lastRelease && <LastRelease day={health.lastRelease} version={health.version} />}
            {health?.problem && <Problem problem={health.problem} />}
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
