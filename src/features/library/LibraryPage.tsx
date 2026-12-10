import { AnimatePresence } from 'motion/react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { getArticleById } from '../../data/articles'
import { categories, getCategory } from '../../data/categories'
import type { Article, CategoryId } from '../../types/content'
import { useSavedArticles } from '../../hooks/useSavedArticles'
import { useToast } from '../../components/Toast'
import { ArticleListCard } from '../../components/ArticleListCard'
import { Popover } from '../../components/Popover'
import { CategoryIcon, CheckIcon, ChevronDownIcon, PlusIcon, SlidersIcon } from '../../components/icons'
import { sortEntries, SORT_LABELS, type SortKey } from './librarySort'

export function LibraryPage() {
  const { entries, remove, restore } = useSavedArticles()
  const toast = useToast()
  const [sort, setSort] = useState<SortKey>('added')
  const [filter, setFilter] = useState<CategoryId | null>(null)
  const [sortOpen, setSortOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const sortRef = useRef<HTMLButtonElement>(null)
  const filterRef = useRef<HTMLButtonElement>(null)
  const closeSort = useCallback(() => setSortOpen(false), [])
  const closeFilter = useCallback(() => setFilterOpen(false), [])

  const items = useMemo(() => {
    const resolved = entries
      .map((e) => ({ entry: e, article: getArticleById(e.articleId) }))
      .filter((x): x is { entry: typeof x.entry; article: Article } => Boolean(x.article))
      .filter((x) => !filter || x.article.category === filter)
    return sortEntries(resolved, sort)
  }, [entries, filter, sort])

  const onRemove = (articleId: string) => {
    const entry = entries.find((e) => e.articleId === articleId)
    remove(articleId)
    if (entry) toast.show('Koleksiyondan çıkarıldı', { label: 'Geri al', onAction: () => restore(entry) })
  }

  return (
    <div className="pb-8">
      <header className="flex items-center justify-between pt-[30px] pr-[12px] pl-[19px] md:px-0 lg:pt-4">
        <h1 className="text-[31px] leading-none font-[500] tracking-[-0.015em] md:text-[38px]" style={{ fontVariationSettings: '"opsz" 40' }}>
          Koleksiyonum
        </h1>
        <Link
          to="/"
          aria-label="İçerik ekle — Keşfet’e git"
          title="İçerik ekle"
          className="ufuk-pressable inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-sand/70"
        >
          <PlusIcon size={27} strokeWidth={1.5} />
        </Link>
      </header>

      {/* — Sıralama çubuğu — */}
      <div className="relative mx-[17px] mt-[22px] flex h-[48px] items-center justify-between rounded-[14px] bg-surface pr-[4px] pl-[6px] shadow-[0_1px_3px_rgb(120_90_60/0.06),0_0_0_1px_rgb(235_220_207/0.55)] md:mx-0">
        <div className="relative">
          <button
            ref={sortRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={sortOpen}
            onClick={() => setSortOpen((o) => !o)}
            className="ufuk-pressable inline-flex h-11 items-center gap-[8px] rounded-[10px] px-[8px] text-[13.5px] font-medium tracking-[-0.01em] text-ink hover:bg-sand/60"
          >
            <span>Sıralama: {SORT_LABELS[sort]}</span>
            <ChevronDownIcon size={17} strokeWidth={1.7} className={`transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
          </button>
          <Popover open={sortOpen} onClose={closeSort} triggerRef={sortRef} label="Sıralama seçenekleri" align="left" role="menu">
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <button
                key={k}
                type="button"
                role="menuitemradio"
                aria-checked={sort === k}
                onClick={() => {
                  setSort(k)
                  closeSort()
                  sortRef.current?.focus()
                }}
                className="ufuk-pressable flex h-11 w-full items-center justify-between gap-6 rounded-[10px] px-3 text-left text-[14.5px] text-ink hover:bg-sand/70"
              >
                {SORT_LABELS[k]}
                {sort === k && <CheckIcon size={18} className="text-bronze" />}
              </button>
            ))}
          </Popover>
        </div>

        <div className="relative">
          <button
            ref={filterRef}
            type="button"
            aria-label={filter ? `Filtre: ${getCategory(filter).name}` : 'Kategoriye göre filtrele'}
            aria-haspopup="dialog"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((o) => !o)}
            className={`ufuk-pressable relative inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-ink hover:bg-sand/60 ${filter ? 'text-bronze' : ''}`}
          >
            <SlidersIcon size={23} strokeWidth={1.5} />
            {filter && <span aria-hidden="true" className="absolute top-[9px] right-[9px] h-[7px] w-[7px] rounded-full bg-accent" />}
          </button>
          <Popover open={filterOpen} onClose={closeFilter} triggerRef={filterRef} label="Kategori filtresi" className="w-[250px]">
            <p className="px-3 pt-2 pb-1 text-[12.5px] font-semibold tracking-[0.06em] text-ink-muted uppercase">Kategori</p>
            {[null, ...categories.map((c) => c.id)].map((id) => {
              const active = filter === id
              return (
                <button
                  key={id ?? 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(id)
                    closeFilter()
                    filterRef.current?.focus()
                  }}
                  className="ufuk-pressable flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-[14.5px] text-ink hover:bg-sand/70"
                >
                  {id ? (
                    <CategoryIcon name={getCategory(id).icon} size={18} strokeWidth={1.5} className="text-bronze" />
                  ) : (
                    <span className="inline-block w-[18px]" />
                  )}
                  <span className="flex-1">{id ? getCategory(id).name : 'Tümü'}</span>
                  {active && <CheckIcon size={18} className="text-bronze" />}
                </button>
              )
            })}
          </Popover>
        </div>
      </div>

      {/* — Liste — */}
      {items.length === 0 ? (
        <div className="mx-[17px] mt-6 rounded-[17px] border border-line-soft bg-surface px-6 py-7 text-center md:mx-0">
          <p className="ufuk-serif text-[20px] font-[600]">{filter ? 'Bu kategoride kayıt yok' : 'Koleksiyonun henüz boş'}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            Makalelerdeki kaydet simgesine dokunarak okumak istediklerini burada toplayabilirsin.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            {filter && (
              <button type="button" onClick={() => setFilter(null)} className="ufuk-pressable h-11 rounded-full px-5 text-[14.5px] font-medium text-bronze-text hover:bg-sand">
                Filtreyi kaldır
              </button>
            )}
            <Link to="/" className="ufuk-pressable inline-flex h-11 items-center rounded-full bg-sand px-5 text-[14.5px] font-medium text-bronze-text">
              Keşfet’e git
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-[17px] grid gap-[11px] px-[10px] md:grid-cols-2 md:gap-4 md:px-0" aria-label="Kaydedilen içerikler">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map(({ article }) => (
              <li key={article.id}>
                <ArticleListCard
                  layout
                  article={article}
                  saved
                  onToggleSave={() => onRemove(article.id)}
                />
              </li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
