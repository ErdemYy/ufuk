import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { entriesByCategory, getCategory, isCategoryId } from '../../content/catalog'
import { DIFFICULTIES, type Difficulty } from '../../content/core'
import { toggleBookmark } from '../../data/actions'
import { useAllProgress, useBookmarkIds } from '../../data/hooks'
import { useToast } from '../../components/Toast'
import { ArticleListCard } from '../../components/ArticleListCard'
import { BackButton } from '../../components/BackButton'
import { ArrowRightIcon, CategoryIcon } from '../../components/icons'
import { NotFoundPage } from '../../app/NotFoundPage'
import { collator } from '../library/librarySort'

export const DIFFICULTY_LABELS: Record<Difficulty, string> = { baslangic: 'Başlangıç', orta: 'Orta', ileri: 'İleri' }

type CatSort = 'yeni' | 'kisa' | 'baslik'
const CAT_SORTS: Record<CatSort, string> = { yeni: 'En yeni', kisa: 'En kısa', baslik: 'A–Z' }

export function CategoryPage() {
  const { categoryId } = useParams()
  const [params, setParams] = useSearchParams()
  const bookmarks = useBookmarkIds()
  const progress = useAllProgress()
  const toast = useToast()
  const level = params.get('seviye') as Difficulty | null
  const sort = (params.get('sirala') as CatSort | null) ?? 'yeni'

  const list = useMemo(() => {
    if (!isCategoryId(categoryId)) return []
    const base = entriesByCategory(categoryId).filter((a) => !level || a.difficulty === level)
    const byTitle = (a: (typeof base)[number], b: (typeof base)[number]) => collator.compare(a.title, b.title)
    if (sort === 'kisa') return [...base].sort((a, b) => a.readingMinutes - b.readingMinutes || byTitle(a, b))
    if (sort === 'baslik') return [...base].sort(byTitle)
    return [...base].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || byTitle(a, b))
  }, [categoryId, level, sort])

  if (!isCategoryId(categoryId)) return <NotFoundPage />
  const category = getCategory(categoryId)
  const total = entriesByCategory(categoryId).length
  const status = new Map(progress?.map((p) => [p.articleId, p.status]) ?? [])
  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }

  return (
    <div className="pb-8">
      <div className="flex items-center pt-[10px] pl-[10px] md:pl-0">
        <BackButton fallback="/kategoriler" />
      </div>
      <header className="mt-[6px] px-[22px] md:px-0">
        <CategoryIcon name={category.icon} size={34} strokeWidth={1.35} className="text-bronze" />
        <h1 className="mt-3 text-[32px] leading-[1.1] font-[600] tracking-[-0.015em]">{category.name}</h1>
        <p className="mt-2 max-w-[520px] text-[15.5px] leading-relaxed text-ink-soft">{category.description}</p>
        <p className="mt-2 text-[13px] text-ink-muted">{total} makale</p>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-2 px-[22px] md:px-0" role="group" aria-label="Seviye filtresi">
        {[null, ...DIFFICULTIES].map((d) => {
          const active = level === d
          return (
            <button
              key={d ?? 'hepsi'}
              type="button"
              aria-pressed={active}
              onClick={() => set('seviye', d)}
              className={`ufuk-pressable h-10 rounded-full px-4 text-[14px] font-medium ${active ? 'bg-ink text-canvas' : 'bg-sand text-ink hover:bg-selected'}`}
            >
              {d ? DIFFICULTY_LABELS[d] : 'Tümü'}
            </button>
          )
        })}
        <label className="ml-auto flex items-center gap-2 text-[13.5px] text-ink-soft">
          Sırala
          <select
            value={sort}
            onChange={(e) => set('sirala', e.target.value === 'yeni' ? null : e.target.value)}
            className="h-10 rounded-full border border-line bg-surface px-3 text-[14px] text-ink"
          >
            {(Object.keys(CAT_SORTS) as CatSort[]).map((k) => (
              <option key={k} value={k}>
                {CAT_SORTS[k]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {total > 0 && (
        <Link
          to={`/test/kategori/${category.id}`}
          className="ufuk-pressable mx-[22px] mt-4 flex items-center justify-between rounded-[16px] bg-highlight px-5 py-4 md:mx-0"
        >
          <span>
            <span className="ufuk-serif block text-[17px] font-[600] text-ink">{category.name} testi</span>
            <span className="text-[13.5px] text-ink-soft">Bu kategorideki sorulardan karışık 10 soru</span>
          </span>
          <ArrowRightIcon size={20} className="text-bronze" />
        </Link>
      )}

      {list.length === 0 ? (
        <div className="mx-[22px] mt-6 rounded-[16px] border border-line-soft bg-surface px-5 py-6 md:mx-0">
          <p className="ufuk-serif text-[19px] font-[600]">Bu seviyede makale yok</p>
          <button type="button" onClick={() => set('seviye', null)} className="ufuk-pressable mt-3 h-11 rounded-full bg-sand px-5 text-[14.5px] font-medium text-bronze-text">
            Tüm seviyeleri göster
          </button>
        </div>
      ) : (
        <ul className="mt-5 grid gap-[11px] px-[11px] md:grid-cols-2 md:gap-4 md:px-0">
          {list.map((a) => (
            <li key={a.id}>
              <ArticleListCard
                article={a}
                meta={status.get(a.id) === 'completed' ? 'Okundu' : status.get(a.id) === 'reading' ? 'Okunuyor' : DIFFICULTY_LABELS[a.difficulty]}
                saved={bookmarks.has(a.id)}
                onToggleSave={async () => toast.show((await toggleBookmark(a)) ? 'Kaydedilenlere eklendi' : 'Kaydedilenlerden çıkarıldı')}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
