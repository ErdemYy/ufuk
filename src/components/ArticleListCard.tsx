import { motion } from 'motion/react'
import { Link } from 'react-router'
import type { ReactNode } from 'react'
import type { CatalogEntry } from '../content/types'
import { getImage } from '../content/catalog'
import { CategoryChip } from './CategoryChip'
import { Photo } from './Photo'
import { BookmarkIcon, ClockIcon } from './icons'

interface Props {
  article: CatalogEntry
  saved?: boolean
  onToggleSave?: () => void
  /** Kaydet düğmesi yerine gösterilecek özel eylem (ör. listeden çıkar) */
  action?: ReactNode
  /** Süre satırının yanında gösterilecek kısa durum (ör. “Okunuyor”) */
  meta?: ReactNode
  /** Liste animasyonu için (koleksiyondan çıkarma) */
  layout?: boolean
}

/**
 * Referanstaki “Koleksiyonum” kartı: solda yuvarlatılmış kare fotoğraf,
 * sağda kategori etiketi, serif başlık, saat + süre ve sağ üstte bronz kayıt ikonu.
 */
export function ArticleListCard({ article, saved = false, onToggleSave, action, meta, layout = false }: Props) {
  return (
    <motion.article
      layout={layout}
      initial={layout ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
      transition={{ duration: 0.25, ease: [0.22, 0.61, 0.36, 1] }}
      className="relative flex min-h-[130px] items-stretch gap-[17px] rounded-[17px] border border-line-soft bg-surface p-[9px] pr-[46px] shadow-card"
    >
      <div className="h-[106px] w-[106px] shrink-0 self-center overflow-hidden rounded-[13px] bg-sand md:h-[116px] md:w-[116px]">
        <Photo image={getImage(article.cover, 'thumb', article.coverAlt)} decorative />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center py-[5px]">
        <CategoryChip category={article.categoryId} size="sm" className="self-start" />
        <h3 className="mt-[8px] text-[18.5px] leading-[1.2] font-[600] tracking-[-0.005em] text-ink">
          <Link
            to={`/makale/${article.slug}`}
            className="outline-none after:absolute after:inset-0 after:rounded-[17px] after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-bronze"
          >
            {article.title}
          </Link>
        </h3>
        <p className="mt-[9px] flex items-center gap-[6px] text-[12.5px] text-ink-muted">
          <ClockIcon size={15} strokeWidth={1.5} className="text-ink-soft" />
          <span>
            <span className="ufuk-sr-only">Okuma süresi: </span>
            {article.readingMinutes} dk
          </span>
          {meta ? <span className="ml-1 truncate text-bronze-text">· {meta}</span> : null}
        </p>
      </div>
      {action ?? (onToggleSave ? (
      <button
        type="button"
        onClick={onToggleSave}
        aria-pressed={saved}
        aria-label={saved ? `${article.title} — koleksiyondan çıkar` : `${article.title} — koleksiyona kaydet`}
        className="ufuk-pressable absolute top-[7px] right-[5px] z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-bronze hover:bg-sand/70"
      >
        <motion.span key={String(saved)} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 18 }}>
          <BookmarkIcon filled={saved} size={21} strokeWidth={1.6} />
        </motion.span>
      </button>
      ) : null)}
    </motion.article>
  )
}
