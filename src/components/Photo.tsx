import type { ImgHTMLAttributes } from 'react'
import type { ResponsiveImage } from '../content/types'

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt'> {
  image: ResponsiveImage
  /** Dekoratif kullanımda (yanında başlık zaten varsa) boş alt */
  decorative?: boolean
}

/** Yerel, optimize edilmiş görsel. Kırpma odağı içerik modelinden gelir. */
export function Photo({ image, decorative = false, className = '', style, loading = 'lazy', ...rest }: Props) {
  return (
    <img
      src={image.src}
      srcSet={image.srcSet}
      alt={decorative ? '' : image.alt}
      loading={loading}
      decoding="async"
      draggable={false}
      className={`h-full w-full object-cover ${className}`}
      style={{ objectPosition: image.focus ?? '50% 50%', ...style }}
      {...rest}
    />
  )
}
