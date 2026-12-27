'use client'

import { Fragment } from 'react'
import { motion } from 'motion/react'
import Image, { type ImageLoaderProps } from 'next/image'
import { CodeBlock } from '@/components/characters/CodeBlock'
import { Facts } from '@/components/docs/Section'
import { SPRING_LAYOUT } from '@/lib/ease'
import { PICTURE, pictureUrl, type LibraryPicture } from '@/lib/catalog/picture-sizes'
import type { Library } from '@/lib/libraries'
import { cn } from '@/lib/utils'
import s from './gallery.module.css'
import { MostUsed } from './MostUsed'

type Props = {
  library: Library
  /** In the order of its parts. */
  pictures: readonly LibraryPicture[]
  /** The needs this project does not cover. */
  lacks: readonly string[]
  mostUsed: boolean
  open: boolean
  onToggle: () => void
}

/** A picture and a name, followed by everything about the library. The grid puts the open panel under the whole row. */
export function LibraryTile({ library, pictures, lacks, mostUsed, open, onToggle }: Props) {
  const { id, name, fit, price, parts } = library
  const panel = `${id}-more`
  return (
    <>
      <motion.div id={id} className={cn(s.tile, lacks.length > 0 && s.off)} data-open={open} layout="position" transition={SPRING_LAYOUT}>
        <Picture picture={pictures[0]} alt={`${parts[0]} from ${name}`} sizes="(min-width: 860px) 326px, (min-width: 560px) 50vw, 100vw" />
        <h2>
          <Image src={`/libraries/marks/${id}.webp`} alt="" width={24} height={24} data-mark={id} className={s.mark} />
          <button type="button" aria-expanded={open} aria-controls={open ? panel : undefined} onClick={onToggle}>
            {name}
          </button>
          {mostUsed && <MostUsed />}
        </h2>
        <p>{fit}</p>
        <p className={s.small}>{lacks.length > 0 ? <strong>Needs {lacks.join(' and ')}</strong> : price}</p>
      </motion.div>
      {open && <Panel id={panel} library={library} pictures={pictures} lacks={lacks} />}
    </>
  )
}

function Panel({ id: panel, library, pictures, lacks }: Pick<Props, 'library' | 'pictures' | 'lacks'> & { id: string }) {
  const { name, needs, price, skip, check, site, install, parts, pages } = library
  const needed = needs.map((need, i) => (
    <Fragment key={need}>
      {i > 0 && ', '}
      {lacks.includes(need) ? <strong>{need}</strong> : need}
    </Fragment>
  ))
  const website = (
    <a href={`https://${site}`} target="_blank" rel="noreferrer">
      {site}
      <span className="sr-only">, opens in a new tab</span>
    </a>
  )
  return (
    <div id={panel} className={s.panel} role="group" aria-label={`About ${name}`}>
      <Facts
        rows={[
          ['Needs', needed, 'needs'],
          ['Price', price, 'price'],
          ['Skip it for', skip, 'skip'],
          ['It works when', check, 'check'],
          ['Website', website, 'site'],
        ]}
      />
      <div>
        <div className={s.parts}>
          {parts.map((part, i) => (
            <a key={part} href={pages[i]} target="_blank" rel="noreferrer">
              <Picture picture={pictures[i]} alt="" sizes="(min-width: 860px) 150px, 33vw" />
              {part}
              <span className="sr-only"> from {name}, opens in a new tab</span>
            </a>
          ))}
        </div>
        <CodeBlock code={install} label={`the install command for ${name}`} />
      </div>
    </div>
  )
}

type PictureProps = { picture: LibraryPicture | undefined; alt: string; sizes: string }

/** Both themes are in the page, but the browser only loads the one that shows. The bucket has every size, so nothing is resized here. */
function Picture({ picture, alt, sizes }: PictureProps) {
  const light = picture?.light ?? picture?.dark
  const dark = picture?.dark ?? picture?.light
  const shared = { sizes, width: PICTURE.width, height: PICTURE.height, loader: ({ src, width }: ImageLoaderProps) => pictureUrl(src, width) }
  return (
    <span className={s.picture}>
      {light && <Image {...shared} src={light} alt={alt} className={s.light} />}
      {dark && <Image {...shared} src={dark} alt={alt} className={s.dark} />}
    </span>
  )
}
