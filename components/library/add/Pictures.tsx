import Image from 'next/image'
import { PICTURE } from '@/lib/catalog/picture-sizes'
import type { DraftPicture } from '@/lib/owner/types'
import p from '../picture.module.css'
import s from './add.module.css'

/** A picture that is not stored anywhere yet. */
export function Preview({ picture, alt, className = '' }: { picture: DraftPicture; alt: string; className?: string }) {
  const size = { width: PICTURE.width, height: PICTURE.height, unoptimized: true }
  return (
    <span className={`${p.picture} ${className}`}>
      <Image {...size} src={picture.light} alt={alt} className={p.light} />
      <Image {...size} src={picture.dark ?? picture.light} alt={alt} className={p.dark} />
    </span>
  )
}

type Props = { pictures: readonly DraftPicture[]; onChange: (pictures: readonly DraftPicture[]) => void }

/** The first one is the cover. */
export function Pictures({ pictures, onChange }: Props) {
  if (pictures.length === 0) return null
  return (
    <ul className={s.pictures}>
      {pictures.map((picture, i) => {
        const others = pictures.filter((one) => one !== picture)
        return (
          <li key={picture.light}>
            <Preview picture={picture} alt={i === 0 ? 'The cover' : `Picture ${i + 1}`} />
            <div>
              <span>{i === 0 ? 'Cover' : `Picture ${i + 1}`}</span>
              {i > 0 && (
                <button type="button" className={s.link} onClick={() => onChange([picture, ...others])}>
                  Make cover<span className="sr-only">, picture {i + 1}</span>
                </button>
              )}
              <button type="button" className={s.link} onClick={() => onChange(others)}>
                Remove<span className="sr-only"> picture {i + 1}</span>
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
