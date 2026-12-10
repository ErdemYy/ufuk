import { useState } from 'react'
import { Link } from 'react-router'
import { getEntry } from '../../content/catalog'
import { deleteNote, LIMITS, updateNote } from '../../data/actions'
import { useNotes } from '../../data/hooks'
import { useBusy } from '../../lib/busy'
import { PageHeader, btn } from '../../components/PageHeader'
import { useToast } from '../../components/Toast'
import { EditIcon, TrashIcon } from '../../components/icons'
import { formatDateTime } from '../articles/ArticleSheets'
import { EmptyState } from '../library/LibraryPage'

export function NotesPage() {
  const notes = useNotes()
  const toast = useToast()
  const [editing, setEditing] = useState<string | null>(null)
  const [text, setText] = useState('')
  useBusy('not-duzenleme', editing !== null)

  const groups = new Map<string, NonNullable<typeof notes>>()
  for (const n of notes ?? []) groups.set(n.articleId, [...(groups.get(n.articleId) ?? []), n])

  return (
    <div className="pb-10">
      <PageHeader title="Notlarım" description="Notların düz metin olarak yalnızca bu cihazda saklanır." fallback="/profil" />
      {notes === undefined ? null : notes.length === 0 ? (
        <EmptyState title="Henüz notun yok" text="Bir makalenin sonundaki “Notlarım” bölümünden not ekleyebilirsin." />
      ) : (
        <div className="mt-6 space-y-6 px-[17px] md:px-0">
          {[...groups.entries()].map(([articleId, list]) => {
            const a = getEntry(articleId)
            return (
              <section key={articleId} aria-label={a?.title ?? list[0]!.articleTitle}>
                <h2 className="text-[19px] leading-snug font-[600]">
                  {a ? (
                    <Link to={`/makale/${a.slug}`} className="hover:underline">
                      {a.title}
                    </Link>
                  ) : (
                    `${list[0]!.articleTitle} (artık mevcut değil)`
                  )}
                </h2>
                <ul className="mt-3 space-y-3">
                  {list.map((n) => (
                    <li key={n.id} className="rounded-[16px] border border-line-soft bg-surface px-4 py-3 shadow-card">
                      {editing === n.id ? (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault()
                            try {
                              await updateNote(n.id, text)
                              setEditing(null)
                              toast.show('Not güncellendi')
                            } catch (err) {
                              toast.show((err as Error).message)
                            }
                          }}
                        >
                          <label className="ufuk-sr-only" htmlFor={`not-${n.id}`}>
                            Notu düzenle
                          </label>
                          <textarea
                            id={`not-${n.id}`}
                            autoFocus
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            maxLength={LIMITS.noteChars}
                            rows={4}
                            className="w-full resize-y rounded-[12px] border border-line bg-canvas px-3 py-2 text-[16px] leading-relaxed text-ink focus:border-line-strong focus:outline-none"
                          />
                          <div className="mt-2 flex justify-end gap-2">
                            <button type="button" onClick={() => setEditing(null)} className={btn.ghost}>
                              Vazgeç
                            </button>
                            <button type="submit" disabled={!text.trim()} className={`${btn.primary} h-11 px-5`}>
                              Kaydet
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-ink-body">{n.text}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[12px] text-ink-muted">{formatDateTime(n.updatedAt)}</span>
                            <span className="flex gap-1">
                              <button
                                type="button"
                                aria-label="Notu düzenle"
                                onClick={() => {
                                  setEditing(n.id)
                                  setText(n.text)
                                }}
                                className="ufuk-pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft hover:bg-sand"
                              >
                                <EditIcon size={18} />
                              </button>
                              <button
                                type="button"
                                aria-label="Notu sil"
                                onClick={async () => {
                                  await deleteNote(n.id)
                                  toast.show('Not silindi')
                                }}
                                className="ufuk-pressable inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft hover:bg-sand"
                              >
                                <TrashIcon size={18} />
                              </button>
                            </span>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
