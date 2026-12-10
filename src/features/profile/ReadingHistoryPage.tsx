import { useState } from 'react'
import { getEntry } from '../../content/catalog'
import { clearReadingHistory, markUnread } from '../../data/actions'
import { useAllProgress } from '../../data/hooks'
import { ArticleListCard } from '../../components/ArticleListCard'
import { PageHeader, btn } from '../../components/PageHeader'
import { Sheet, useSheet } from '../../components/Sheet'
import { useToast } from '../../components/Toast'
import { CloseIcon } from '../../components/icons'
import { formatDate } from '../articles/ArticleSheets'
import { EmptyState } from '../library/LibraryPage'

type Filter = 'reading' | 'completed'

export function ReadingHistoryPage() {
  const all = useAllProgress()
  const [filter, setFilter] = useState<Filter>('reading')
  const confirm = useSheet('okuma-gecmisi-temizle')
  const toast = useToast()
  const list = (all ?? []).filter((p) => p.status === filter)
  const count = (s: Filter) => (all ?? []).filter((p) => p.status === s).length

  return (
    <div className="pb-10">
      <PageHeader
        title="Okuma Geçmişim"
        description="Bir makaleyi açmak onu “okundu” yapmaz. Metnin sonuna ulaşıp yeterince süre geçirdiğinde ya da elle işaretlediğinde tamamlanır. Süre yalnızca sekme ekrandayken sayılır."
        fallback="/profil"
      />
      <div className="mx-[17px] mt-5 flex gap-1 rounded-full bg-sand/70 p-1 md:mx-0" role="group" aria-label="Okuma durumu">
        {(
          [
            ['reading', 'Okunuyor'],
            ['completed', 'Tamamlandı'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={`ufuk-pressable h-10 flex-1 rounded-full text-[14px] font-medium ${filter === id ? 'bg-canvas text-ink shadow-card' : 'text-ink-soft'}`}
          >
            {label} ({count(id)})
          </button>
        ))}
      </div>

      {all === undefined ? null : list.length === 0 ? (
        <EmptyState
          title={filter === 'reading' ? 'Yarım kalan okuman yok' : 'Henüz tamamlanan okuman yok'}
          text="Okudukça burada görünecek. Kayıtlar yalnızca bu cihazda tutulur."
        />
      ) : (
        <ul className="mt-[17px] grid gap-[11px] px-[10px] md:grid-cols-2 md:gap-4 md:px-0">
          {list.map((p) => {
            const a = getEntry(p.articleId)
            if (!a) return null
            const meta =
              p.status === 'completed'
                ? `Tamamlandı · ${formatDate(p.completedAt ?? p.updatedAt)}${p.markedManually ? ' (elle)' : ''}`
                : `%${Math.round(p.position * 100)} · ${formatDate(p.updatedAt)}`
            return (
              <li key={p.articleId}>
                <ArticleListCard
                  article={a}
                  meta={meta}
                  action={
                    <button
                      type="button"
                      aria-label={`${a.title} — geçmişten sil`}
                      onClick={async () => {
                        await markUnread(a.id)
                        toast.show('Geçmişten silindi')
                      }}
                      className="ufuk-pressable absolute top-[7px] right-[5px] z-10 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-sand/70"
                    >
                      <CloseIcon size={19} />
                    </button>
                  }
                />
              </li>
            )
          })}
        </ul>
      )}

      {all && all.length > 0 && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={confirm.show} className={btn.ghost}>
            Tüm okuma geçmişini temizle
          </button>
        </div>
      )}
      <Sheet open={confirm.open} onClose={confirm.close} title="Okuma geçmişi silinsin mi?" description={`${all?.length ?? 0} kayıt kalıcı olarak silinecek. Kaydedilenler, koleksiyonlar ve notlar etkilenmez.`}>
        <div className="flex gap-2">
          <button type="button" onClick={confirm.close} className={`${btn.secondary} flex-1`}>
            Vazgeç
          </button>
          <button
            type="button"
            onClick={async () => {
              await clearReadingHistory()
              confirm.close()
              toast.show('Okuma geçmişi temizlendi')
            }}
            className={`${btn.danger} flex-1`}
          >
            Temizle
          </button>
        </div>
      </Sheet>
    </div>
  )
}
