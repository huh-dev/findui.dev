'use client'

import Image, { type ImageLoaderProps } from 'next/image'
import { PICTURE, pictureUrl, type LibraryPicture } from '@/lib/catalog/picture-sizes'
import { cn } from '@/lib/utils'
import s from './picture.module.css'

type Props = {
  picture: LibraryPicture | undefined
  /** Stands in for a picture that nobody has taken yet. */
  name: string
  /** Empty where the name is next to it. */
  alt?: string
  sizes: string
  className?: string
}

/** Both themes are in the page, but the browser only loads the one that shows. The bucket has every size, so nothing is resized here. */
export function Picture({ picture, name, alt = '', sizes, className }: Props) {
  const light = picture?.light ?? picture?.dark
  const dark = picture?.dark ?? picture?.light
  const shared = { alt, sizes, width: PICTURE.width, height: PICTURE.height, loader: ({ src, width }: ImageLoaderProps) => pictureUrl(src, width) }
  return (
    <span className={cn(s.picture, className)} data-picture>
      {light && dark ? (
        <>
          <Image {...shared} src={light} alt={alt} className={s.light} />
          <Image {...shared} src={dark} alt={alt} className={s.dark} />
        </>
      ) : (
        <span aria-hidden="true" className={s.name}>
          {name}
        </span>
      )}
    </span>
  )
}
