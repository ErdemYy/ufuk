import { useMediaUrl } from '../data/hooks'
import { UserIcon } from './icons'

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toLocaleUpperCase('tr-TR'))
    .join('')
}

/** Profil fotoğrafı, yoksa baş harfler, o da yoksa sade ikon. */
export function Avatar({ name, mediaId, size = 92 }: { name?: string; mediaId?: string; size?: number }) {
  const url = useMediaUrl(mediaId)
  const ini = name ? initials(name) : ''
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-sand text-bronze"
      style={{ width: size, height: size }}
    >
      {url ? (
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : ini ? (
        <span className="ufuk-serif font-[600] text-bronze-text" style={{ fontSize: size * 0.38 }}>
          {ini}
        </span>
      ) : (
        <UserIcon size={size * 0.48} strokeWidth={1.3} />
      )}
    </span>
  )
}
