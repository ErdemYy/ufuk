import { AnimatePresence } from 'motion/react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { categories, getCategory, getEntry, getImage } from '../../content/catalog'
import type { CatalogEntry, CategoryId } from '../../content/types'
import { createCollection, LIMITS, restoreBookmark, toggleBookmark, toggleQueue } from '../../data/actions'
import { useBookmarks, useCollections, useQueue } from '../../data/hooks'
import { useToast } from '../../components/Toast'
import { ArticleListCard } from '../../components/ArticleListCard'
import { Popover } from '../../components/Popover'
import { Photo } from '../../components/Photo'
import { Sheet, useSheet } from '../../components/Sheet'
import { CategoryIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, FolderIcon, PlusIcon, SlidersIcon } from '../../components/icons'
import { sortItems, SORT_LABELS, type SortKey } from './librarySort'

type Tab = 'kaydedilenler' | 'okuma-listesi' | 'koleksiyonlar'
const TABS: { id: Tab; label: string }[] = [
  { id: 'kaydedilenler', label: 'Kaydedilenler' },
  { id: 'okuma-listesi', label: 'Okuma Listesi' },
  { id: 'koleksiyonlar', label: 'Koleksiyonlar' },
]

export function LibraryPage() {
  const [params, setParams] = useSearchParams()
  const tab = (TABS.find((t) => t.id === params.get('bolum'))?.id ?? 'kaydedilenler') as Tab
  const create = useSheet('koleksiyon-olustur')

  return (
    <div className="pb-8">
      <header className="flex items-center justify-between pt-[30px] pr-[12px] pl-[19px] md:px-0 lg:pt-4">
        <h1 className="text-[31px] leading-none font-[500] tracking-[-0.015em] md:text-[38px]" style={{ fontVariationSettings: '"opsz" 40' }}>
          Koleksiyonum
        </h1>
        <button
          type="button"
          onClick={create.show}
          aria-label="Yeni koleksiyon oluştur"
          title="Yeni koleksiyon"
          className="ufuk-pressable inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-sand/70"
        >
          <PlusIcon size={27} strokeWidth={1.5} />
        </button>
      </header>

      <nav aria-label="Koleksiyon bölümleri" className="mx-[17px] mt-[18px] flex gap-1 rounded-full bg-sand/70 p-1 md:mx-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => setParams(t.id === 'kaydedilenler' ? {} : { bolum: t.id }, { replace: true })}
            className={`ufuk-pressable h-10 flex-1 rounded-full text-[13.5px] font-medium tracking-[-0.01em] transition-colors ${
              tab === t.id ? 'bg-canvas text-ink shadow-card' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'koleksiyonlar' ? <CollectionsList onCreate={create.show} /> : <ArticleShelf tab={tab} />}

      <CreateCollectionSheet open={create.open} onClose={create.close} />
    </div>
  )
}

function ArticleShelf({ tab }: { tab: Exclude<Tab, 'koleksiyonlar'> }) {
  const bookmarks = useBookmarks()
  const queue = useQueue()
  const toast = useToast()
  const [sort, setSort] = useState<SortKey>('added')
  const [filter, setFilter] = useState<CategoryId | null>(null)
  const raw = tab === 'kaydedilenler' ? bookmarks : queue

  const items = useMemo(() => {
    const resolved = (raw ?? [])
      .map((e) => ({ addedAt: e.addedAt, record: e, article: getEntry(e.articleId) }))
      .filter((x): x is typeof x & { article: CatalogEntry } => Boolean(x.article))
      .filter((x) => !filter || x.article.categoryId === filter)
    return sortItems(resolved, sort)
  }, [raw, filter, sort])

  const onRemove = async (article: CatalogEntry, record: { articleId: string; articleTitle: string; addedAt: string }) => {
    if (tab === 'kaydedilenler') {
      await toggleBookmark(article)
      toast.show('Kaydedilenlerden çıkarıldı', { label: 'Geri al', onAction: () => void restoreBookmark(record) })
    } else {
      await toggleQueue(article)
      toast.show('Okuma listesinden çıkarıldı', { label: 'Geri al', onAction: () => void toggleQueue(article) })
    }
  }

  return (
    <>
      <SortBar sort={sort} setSort={setSort} filter={filter} setFilter={setFilter} />
      {raw === undefined ? null : items.length === 0 ? (
        <EmptyState
          title={filter ? 'Bu kategoride kayıt yok' : tab === 'kaydedilenler' ? 'Henüz kaydettiğin bir makale yok' : 'Okuma listen boş'}
          text={
            tab === 'kaydedilenler'
              ? 'Makalelerdeki kaydet simgesine dokunarak okumak istediklerini burada toplayabilirsin.'
              : 'Bir makalenin seçenekler menüsünden “Okuma listesine ekle”yi seçerek sonraya bırakabilirsin.'
          }
          onClear={filter ? () => setFilter(null) : undefined}
        />
      ) : (
        <ul className="mt-[17px] grid gap-[11px] px-[10px] md:grid-cols-2 md:gap-4 md:px-0" aria-label={tab === 'kaydedilenler' ? 'Kaydedilen makaleler' : 'Okuma listesi'}>
          <AnimatePresence initial={false} mode="popLayout">
            {items.map(({ article, record }) => (
              <li key={article.id}>
                {tab === 'kaydedilenler' ? (
                  <ArticleListCard layout article={article} saved onToggleSave={() => void onRemove(article, record)} />
                ) : (
                  <ArticleListCard
                    layout
                    article={article}
                    action={
                      <button
                        type="button"
                        onClick={() => void onRemove(article, record)}
                        aria-label={`${article.title} — okuma listesinden çıkar`}
                        className="ufuk-pressable absolute top-[7px] right-[5px] z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-sand/70"
                      >
                        <CloseIcon size={19} />
                      </button>
                    }
                  />
                )}
              </li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </>
  )
}

export function SortBar({
  sort,
  setSort,
  filter,
  setFilter,
}: {
  sort: SortKey
  setSort: (k: SortKey) => void
  filter: CategoryId | null
  setFilter: (c: CategoryId | null) => void
}) {
  const [sortOpen, setSortOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const sortRef = useRef<HTMLButtonElement>(null)
  const filterRef = useRef<HTMLButtonElement>(null)
  const closeSort = useCallback(() => setSortOpen(false), [])
  const closeFilter = useCallback(() => setFilterOpen(false), [])
  return (
    <div className="relative mx-[17px] mt-[14px] flex h-[48px] items-center justify-between rounded-[14px] bg-surface pr-[4px] pl-[6px] shadow-[0_1px_3px_rgb(120_90_60/0.06),0_0_0_1px_rgb(235_220_207/0.55)] md:mx-0">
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
        <Popover open={filterOpen} onClose={closeFilter} triggerRef={filterRef} label="Kategori filtresi" className="max-h-[60dvh] w-[250px] overflow-y-auto">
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
                {id ? <CategoryIcon name={getCategory(id).icon} size={18} strokeWidth={1.5} className="text-bronze" /> : <span className="inline-block w-[18px]" />}
                <span className="flex-1">{id ? getCategory(id).name : 'Tümü'}</span>
                {active && <CheckIcon size={18} className="text-bronze" />}
              </button>
            )
          })}
        </Popover>
      </div>
    </div>
  )
}

export function EmptyState({ title, text, onClear }: { title: string; text: string; onClear?: () => void }) {
  return (
    <div className="mx-[17px] mt-6 rounded-[17px] border border-line-soft bg-surface px-6 py-7 text-center md:mx-0">
      <p className="ufuk-serif text-[20px] font-[600]">{title}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{text}</p>
      <div className="mt-4 flex justify-center gap-2">
        {onClear && (
          <button type="button" onClick={onClear} className="ufuk-pressable h-11 rounded-full px-5 text-[14.5px] font-medium text-bronze-text hover:bg-sand">
            Filtreyi kaldır
          </button>
        )}
        <Link to="/" className="ufuk-pressable inline-flex h-11 items-center rounded-full bg-sand px-5 text-[14.5px] font-medium text-bronze-text">
          Keşfet’e git
        </Link>
      </div>
    </div>
  )
}

function CollectionsList({ onCreate }: { onCreate: () => void }) {
  const cols = useCollections()
  if (cols === undefined) return null
  if (cols.length === 0)
    return (
      <div className="mx-[17px] mt-6 rounded-[17px] border border-line-soft bg-surface px-6 py-7 text-center md:mx-0">
        <p className="ufuk-serif text-[20px] font-[600]">Henüz bir koleksiyonun yok</p>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">Makaleleri kendi başlıkların altında gruplamak için bir koleksiyon oluştur.</p>
        <button type="button" onClick={onCreate} className="ufuk-button-primary ufuk-pressable mt-4 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium">
          <PlusIcon size={18} /> Koleksiyon oluştur
        </button>
      </div>
    )
  return (
    <ul className="mt-[17px] grid gap-[11px] px-[10px] md:grid-cols-2 md:gap-4 md:px-0" aria-label="Koleksiyonlar">
      {cols.map((c) => {
        const first = c.articleIds.map(getEntry).find((x) => x !== undefined)
        return (
          <li key={c.id}>
            <Link
              to={`/koleksiyon/${c.id}`}
              className="ufuk-pressable flex min-h-[96px] items-center gap-4 rounded-[17px] border border-line-soft bg-surface p-[9px] pr-4 shadow-card hover:border-line"
            >
              <span className="flex h-[78px] w-[78px] shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-sand text-bronze">
                {first ? <Photo image={getImage(first.cover, 'thumb')} decorative /> : <FolderIcon size={28} strokeWidth={1.4} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="ufuk-serif block truncate text-[18.5px] font-[600] text-ink">{c.name}</span>
                <span className="text-[13px] text-ink-muted">{c.articleIds.length} makale</span>
              </span>
              <ChevronRightIcon size={20} className="text-ink-muted" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function CreateCollectionSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('')
  const toast = useToast()
  return (
    <Sheet open={open} onClose={onClose} title="Yeni koleksiyon" description="Makaleleri istediğin başlık altında grupla.">
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          try {
            await createCollection(name)
            setName('')
            toast.show('Koleksiyon oluşturuldu')
            onClose()
          } catch (err) {
            toast.show((err as Error).message)
          }
        }}
      >
        <label className="block text-[14px] font-medium text-ink-soft" htmlFor="koleksiyon-adi">
          Koleksiyon adı
        </label>
        <input
          id="koleksiyon-adi"
          data-autofocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={LIMITS.collectionName}
          placeholder="Ör. Hafta sonu okumaları"
          className="mt-2 h-12 w-full rounded-full border border-line bg-surface px-5 text-[16px] text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="ufuk-button-primary ufuk-pressable mt-4 h-12 w-full rounded-full text-[15.5px] font-medium disabled:opacity-50"
        >
          Oluştur
        </button>
      </form>
    </Sheet>
  )
}
