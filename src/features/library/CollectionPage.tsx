import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { getEntry } from '../../content/catalog'
import type { CatalogEntry, CategoryId } from '../../content/types'
import { deleteCollection, LIMITS, renameCollection, setInCollection } from '../../data/actions'
import { useCollection } from '../../data/hooks'
import { useToast } from '../../components/Toast'
import { ArticleListCard } from '../../components/ArticleListCard'
import { BackButton } from '../../components/BackButton'
import { Sheet, SheetAction, useSheet, useSwapSheet } from '../../components/Sheet'
import { CloseIcon, EditIcon, MoreIcon, TrashIcon } from '../../components/icons'
import { NotFoundPage } from '../../app/NotFoundPage'
import { EmptyState, SortBar } from './LibraryPage'
import { sortItems, type SortKey } from './librarySort'

export function CollectionPage() {
  const { collectionId } = useParams()
  const col = useCollection(collectionId)
  const toast = useToast()
  const navigate = useNavigate()
  const menu = useSheet('koleksiyon-menu')
  const rename = useSheet('koleksiyon-yeniden-adlandir')
  const confirmDel = useSheet('koleksiyon-sil')
  const swap = useSwapSheet()
  const [sort, setSort] = useState<SortKey>('added')
  const [filter, setFilter] = useState<CategoryId | null>(null)
  const [name, setName] = useState('')

  const items = useMemo(() => {
    if (!col) return []
    const resolved = col.items
      .map((i) => ({ addedAt: i.addedAt, article: getEntry(i.articleId) }))
      .filter((x): x is { addedAt: string; article: CatalogEntry } => Boolean(x.article))
      .filter((x) => !filter || x.article.categoryId === filter)
    return sortItems(resolved, sort)
  }, [col, filter, sort])

  if (col === undefined) return null
  if (col === null) return <NotFoundPage />

  return (
    <div className="pb-8">
      <div className="flex items-center justify-between pt-[10px] pr-[10px] pl-[10px] md:px-0">
        <BackButton fallback="/koleksiyon?bolum=koleksiyonlar" />
        <button
          type="button"
          aria-label="Koleksiyon seçenekleri"
          onClick={menu.show}
          className="ufuk-pressable inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-sand/70"
        >
          <MoreIcon size={24} />
        </button>
      </div>
      <header className="mt-[4px] px-[22px] md:px-0">
        <h1 className="text-[31px] leading-[1.12] font-[600] tracking-[-0.015em] break-words">{col.name}</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">{col.items.length} makale</p>
      </header>
      <SortBar sort={sort} setSort={setSort} filter={filter} setFilter={setFilter} />
      {items.length === 0 ? (
        <EmptyState
          title={filter ? 'Bu kategoride makale yok' : 'Bu koleksiyon boş'}
          text="Bir makalenin seçenekler menüsünden “Koleksiyona ekle”yi seçerek bu koleksiyona ekleyebilirsin."
          onClear={filter ? () => setFilter(null) : undefined}
        />
      ) : (
        <ul className="mt-[17px] grid gap-[11px] px-[10px] md:grid-cols-2 md:gap-4 md:px-0">
          {items.map(({ article }) => (
            <li key={article.id}>
              <ArticleListCard
                article={article}
                action={
                  <button
                    type="button"
                    aria-label={`${article.title} — koleksiyondan çıkar`}
                    onClick={async () => {
                      await setInCollection(col.id, article, false)
                      toast.show('Koleksiyondan çıkarıldı', { label: 'Geri al', onAction: () => void setInCollection(col.id, article, true) })
                    }}
                    className="ufuk-pressable absolute top-[7px] right-[5px] z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-sand/70"
                  >
                    <CloseIcon size={19} />
                  </button>
                }
              />
            </li>
          ))}
        </ul>
      )}

      <Sheet open={menu.open} onClose={menu.close} title={col.name}>
        <SheetAction
          icon={<EditIcon size={20} />}
          label="Yeniden adlandır"
          onClick={() => {
            setName(col.name)
            swap('koleksiyon-yeniden-adlandir')
          }}
        />
        <SheetAction icon={<TrashIcon size={20} />} label="Koleksiyonu sil" hint="Makaleler silinmez" danger onClick={() => swap('koleksiyon-sil')} />
      </Sheet>

      <Sheet open={rename.open} onClose={rename.close} title="Yeniden adlandır">
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            try {
              await renameCollection(col.id, name)
              rename.close()
            } catch (err) {
              toast.show((err as Error).message)
            }
          }}
        >
          <label htmlFor="yeni-ad" className="ufuk-sr-only">
            Koleksiyon adı
          </label>
          <input
            id="yeni-ad"
            data-autofocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.collectionName}
            className="h-12 w-full rounded-full border border-line bg-surface px-5 text-[16px] text-ink focus:border-line-strong focus:outline-none"
          />
          <button type="submit" disabled={!name.trim()} className="ufuk-button-primary ufuk-pressable mt-4 h-12 w-full rounded-full text-[15.5px] font-medium disabled:opacity-50">
            Kaydet
          </button>
        </form>
      </Sheet>

      <Sheet
        open={confirmDel.open}
        onClose={confirmDel.close}
        title="Koleksiyon silinsin mi?"
        description={`“${col.name}” koleksiyonu silinecek. İçindeki makaleler, kaydedilenler ve diğer koleksiyonların etkilenmez.`}
      >
        <div className="flex gap-2">
          <button type="button" onClick={confirmDel.close} className="ufuk-pressable h-12 flex-1 rounded-full bg-sand text-[15px] font-medium text-ink">
            Vazgeç
          </button>
          <button
            type="button"
            onClick={async () => {
              await deleteCollection(col.id)
              toast.show('Koleksiyon silindi')
              navigate('/koleksiyon?bolum=koleksiyonlar', { replace: true })
            }}
            className="ufuk-pressable h-12 flex-1 rounded-full bg-[#9b3b2a] text-[15px] font-medium text-white"
          >
            Sil
          </button>
        </div>
      </Sheet>
    </div>
  )
}
