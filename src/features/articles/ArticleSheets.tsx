import { useBusy } from '../../lib/busy'
import { useState } from 'react'
import type { CatalogEntry } from '../../content/types'
import {
  addNote,
  createCollection,
  deleteNote,
  LIMITS,
  markCompleted,
  markUnread,
  savePreferences,
  setInCollection,
  toggleQueue,
  updateNote,
} from '../../data/actions'
import type { FontScale, LineSpacing } from '../../data/db'
import { useCollections, useInQueue, useNotes, usePreferences, useProgress } from '../../data/hooks'
import { Sheet, SheetAction, useSheet, useSwapSheet } from '../../components/Sheet'
import { useToast } from '../../components/Toast'
import {
  CheckCircleIcon,
  CheckIcon,
  EditIcon,
  FolderIcon,
  ImageIcon,
  LinkIcon,
  ListIcon,
  NoteIcon,
  PlusIcon,
  ShareIcon,
  TextSizeIcon,
  TrashIcon,
} from '../../components/icons'
import { downloadBlob, renderShareCard } from './shareCard'

export const SHEETS = {
  more: 'makale-diger',
  share: 'makale-paylas',
  collections: 'makale-koleksiyon',
  notes: 'makale-notlar',
  settings: 'makale-okuma-ayarlari',
} as const

export function ArticleMoreSheet({ entry }: { entry: CatalogEntry }) {
  const sheet = useSheet(SHEETS.more)
  const swap = useSwapSheet()
  const inQueue = useInQueue(entry.id)
  const progress = useProgress(entry.id)
  const toast = useToast()
  const completed = progress?.status === 'completed'
  return (
    <Sheet open={sheet.open} onClose={sheet.close} title="Makale seçenekleri">
      <div className="flex flex-col gap-1">
        <SheetAction icon={<TextSizeIcon size={21} />} label="Okuma ayarları" hint="Yazı boyutu ve satır aralığı" onClick={() => swap(SHEETS.settings)} />
        <SheetAction
          icon={<ListIcon size={21} />}
          label={inQueue ? 'Okuma listesinden çıkar' : 'Okuma listesine ekle'}
          hint="Daha sonra okumak için"
          pressed={inQueue}
          onClick={async () => {
            const now = await toggleQueue(entry)
            toast.show(now ? 'Okuma listesine eklendi' : 'Okuma listesinden çıkarıldı')
          }}
        />
        <SheetAction icon={<FolderIcon size={21} />} label="Koleksiyona ekle" hint="Kendi koleksiyonlarını düzenle" onClick={() => swap(SHEETS.collections)} />
        <SheetAction icon={<NoteIcon size={21} />} label="Notlarım" hint="Bu makaleye kişisel not ekle" onClick={() => swap(SHEETS.notes)} />
        <SheetAction
          icon={<CheckCircleIcon size={21} />}
          label={completed ? 'Okunmadı olarak işaretle' : 'Okundu olarak işaretle'}
          pressed={completed}
          onClick={async () => {
            if (completed) {
              await markUnread(entry.id)
              toast.show('Okuma kaydı kaldırıldı')
            } else {
              await markCompleted(entry, true)
              toast.show('Okundu olarak işaretlendi')
            }
            sheet.close()
          }}
        />
      </div>
    </Sheet>
  )
}

export function ReadingSettingsSheet() {
  const sheet = useSheet(SHEETS.settings)
  const prefs = usePreferences()
  const sizes: { id: FontScale; label: string }[] = [
    { id: 'kucuk', label: 'Küçük' },
    { id: 'normal', label: 'Normal' },
    { id: 'buyuk', label: 'Büyük' },
  ]
  const spacings: { id: LineSpacing; label: string }[] = [
    { id: 'normal', label: 'Normal' },
    { id: 'genis', label: 'Geniş' },
  ]
  return (
    <Sheet open={sheet.open} onClose={sheet.close} title="Okuma ayarları" description="Bu cihazda saklanır. Sistem yazı boyutu ayarın korunur.">
      <ReadingSettingsControls prefs={prefs} sizes={sizes} spacings={spacings} />
    </Sheet>
  )
}

export function ReadingSettingsControls({
  prefs,
  sizes,
  spacings,
}: {
  prefs: { fontScale: FontScale; lineSpacing: LineSpacing }
  sizes: { id: FontScale; label: string }[]
  spacings: { id: LineSpacing; label: string }[]
}) {
  return (
    <div className="space-y-5">
      <Segmented
        legend="Yazı boyutu"
        value={prefs.fontScale}
        options={sizes}
        onChange={(v) => void savePreferences({ fontScale: v })}
      />
      <Segmented
        legend="Satır aralığı"
        value={prefs.lineSpacing}
        options={spacings}
        onChange={(v) => void savePreferences({ lineSpacing: v })}
      />
      <p
        className="ufuk-prose rounded-[14px] bg-surface px-4 py-3"
        data-font-scale={prefs.fontScale}
        data-line-spacing={prefs.lineSpacing}
      >
        Dünya, Güneş’ten ortalama yaklaşık 150 milyon kilometre uzakta yörüngede dolanır.
      </p>
    </div>
  )
}

export function Segmented<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string
  value: T
  options: { id: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[14px] font-medium text-ink-soft">{legend}</legend>
      <div className="flex gap-1 rounded-full bg-sand p-1">
        {options.map((o) => (
          <label
            key={o.id}
            className={`flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full text-[14.5px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bronze ${
              value === o.id ? 'bg-canvas text-ink shadow-card' : 'text-ink-soft'
            }`}
          >
            <input type="radio" className="ufuk-sr-only" name={legend} checked={value === o.id} onChange={() => onChange(o.id)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function ShareSheet({ entry, highlight }: { entry: CatalogEntry; highlight: string }) {
  const sheet = useSheet(SHEETS.share)
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const url = `${window.location.origin}/makale/${entry.slug}`
  const canShare = typeof navigator.share === 'function'

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.show('Bağlantı kopyalandı')
      sheet.close()
    } catch {
      toast.show('Bağlantı kopyalanamadı')
    }
  }
  const systemShare = async () => {
    try {
      await navigator.share({ title: entry.title, text: entry.summary, url })
      sheet.close()
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') toast.show('Paylaşım şu anda kullanılamıyor')
    }
  }
  const card = async () => {
    setBusy(true)
    try {
      const blob = await renderShareCard(entry, highlight)
      const file = new File([blob], `ufuk-${entry.slug}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: entry.title })
        } catch (e) {
          if ((e as DOMException).name !== 'AbortError') downloadBlob(blob, file.name)
        }
      } else {
        downloadBlob(blob, file.name)
        toast.show('Bilgi kartı indirildi')
      }
    } catch {
      toast.show('Bilgi kartı oluşturulamadı')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Sheet open={sheet.open} onClose={sheet.close} title="Paylaş" description="Kişisel notların ve profil bilgilerin paylaşılmaz.">
      <div className="flex flex-col gap-1">
        <SheetAction icon={<LinkIcon size={21} />} label="Bağlantıyı kopyala" onClick={copy} />
        {canShare && <SheetAction icon={<ShareIcon size={21} />} label="Paylaşım menüsünü aç" hint="Cihazının paylaşım seçenekleri" onClick={systemShare} />}
        <SheetAction
          icon={<ImageIcon size={21} />}
          label={busy ? 'Bilgi kartı hazırlanıyor…' : 'Görsel bilgi kartı'}
          hint="1080×1350 PNG, cihazında üretilir"
          onClick={() => !busy && void card()}
        />
      </div>
    </Sheet>
  )
}

export function CollectionPickerSheet({ entry }: { entry: CatalogEntry }) {
  const sheet = useSheet(SHEETS.collections)
  const cols = useCollections()
  const toast = useToast()
  const [name, setName] = useState('')
  const create = async () => {
    try {
      const id = await createCollection(name)
      await setInCollection(id, entry, true)
      setName('')
      toast.show('Koleksiyon oluşturuldu ve makale eklendi')
    } catch (e) {
      toast.show((e as Error).message)
    }
  }
  return (
    <Sheet open={sheet.open} onClose={sheet.close} title="Koleksiyona ekle" description="Bir makale birden fazla koleksiyonda bulunabilir.">
      {cols && cols.length > 0 ? (
        <ul className="mb-4 space-y-1">
          {cols.map((c) => {
            const included = c.articleIds.includes(entry.id)
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={included}
                  onClick={() => void setInCollection(c.id, entry, !included)}
                  className="ufuk-pressable flex min-h-[52px] w-full items-center gap-3 rounded-[14px] px-3 text-left hover:bg-sand"
                >
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full border ${included ? 'border-bronze bg-bronze text-cream' : 'border-line-strong/60'}`}
                  >
                    {included ? <CheckIcon size={16} strokeWidth={2} /> : null}
                  </span>
                  <span className="flex-1 text-[15.5px] text-ink">{c.name}</span>
                  <span className="text-[13px] text-ink-muted">{c.articleIds.length}</span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mb-4 text-[14.5px] text-ink-soft">Henüz bir koleksiyonun yok. İlkini aşağıdan oluşturabilirsin.</p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void create()
        }}
        className="flex gap-2"
      >
        <label className="flex-1">
          <span className="ufuk-sr-only">Yeni koleksiyon adı</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.collectionName}
            placeholder="Yeni koleksiyon adı"
            className="h-12 w-full rounded-full border border-line bg-surface px-5 text-[16px] text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={!name.trim()}
          className="ufuk-button-primary ufuk-pressable inline-flex h-12 items-center gap-2 rounded-full px-5 text-[15px] font-medium disabled:opacity-50"
        >
          <PlusIcon size={18} /> Oluştur
        </button>
      </form>
    </Sheet>
  )
}

export function NotesSheet({ entry }: { entry: CatalogEntry }) {
  const sheet = useSheet(SHEETS.notes)
  const notes = useNotes(entry.id)
  const toast = useToast()
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  useBusy('not-duzenleme', sheet.open && (text.trim().length > 0 || editing !== null))
  const submit = async () => {
    try {
      if (editing) {
        await updateNote(editing, text)
        toast.show('Not güncellendi')
      } else {
        await addNote(entry, text)
        toast.show('Not eklendi')
      }
      setText('')
      setEditing(null)
    } catch (e) {
      toast.show((e as Error).message)
    }
  }
  return (
    <Sheet open={sheet.open} onClose={sheet.close} title="Notlarım" description="Notların yalnızca bu cihazda saklanır ve paylaşılmaz.">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <label className="block">
          <span className="ufuk-sr-only">{editing ? 'Notu düzenle' : 'Yeni not'}</span>
          <textarea
            data-autofocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={LIMITS.noteChars}
            rows={4}
            placeholder="Bu makaleyle ilgili aklında kalmasını istediğin bir şey…"
            className="w-full resize-y rounded-[16px] border border-line bg-surface px-4 py-3 text-[16px] leading-relaxed text-ink placeholder:text-ink-muted focus:border-line-strong focus:outline-none"
          />
        </label>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[12.5px] text-ink-muted" aria-live="polite">
            {text.length} / {LIMITS.noteChars}
          </span>
          <div className="flex gap-2">
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null)
                  setText('')
                }}
                className="ufuk-pressable h-11 rounded-full px-4 text-[14.5px] text-ink-soft hover:bg-sand"
              >
                Vazgeç
              </button>
            )}
            <button
              type="submit"
              disabled={!text.trim()}
              className="ufuk-button-primary ufuk-pressable h-11 rounded-full px-5 text-[14.5px] font-medium disabled:opacity-50"
            >
              {editing ? 'Kaydet' : 'Not ekle'}
            </button>
          </div>
        </div>
      </form>
      {notes && notes.length > 0 && (
        <ul className="mt-5 space-y-3" aria-label="Bu makaledeki notların">
          {notes.map((n) => (
            <li key={n.id} className="rounded-[16px] border border-line-soft bg-surface px-4 py-3">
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
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  )
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
export function formatDate(iso: string) {
  return new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}
