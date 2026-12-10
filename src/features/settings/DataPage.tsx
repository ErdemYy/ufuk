import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { catalog, contentManifest } from '../../content/catalog'
import {
  applyRestore,
  BackupError,
  backupFilename,
  createBackup,
  deleteAllPersonalData,
  markBackupDone,
  readBackup,
  type RestorePlan,
} from '../../data/backup'
import { db, getMeta, locksSupported } from '../../data/db'
import { useBusy } from '../../lib/busy'
import { downloadBlob, formatBytes } from '../../lib/format'
import { PageHeader, btn } from '../../components/PageHeader'
import { Sheet, useSheet } from '../../components/Sheet'
import { useToast } from '../../components/Toast'
import { DownloadIcon, LockIcon, TrashIcon, UploadIcon } from '../../components/icons'
import { formatDateTime } from '../articles/ArticleSheets'
import { OfflinePrep } from './OfflinePrep'

const TABLE_LABELS: Record<string, string> = {
  profile: 'Profil',
  preferences: 'Tercihler',
  bookmarks: 'Kaydedilen',
  collections: 'Koleksiyon',
  collectionArticles: 'Koleksiyon bağlantısı',
  readingQueue: 'Okuma listesi',
  readingProgress: 'Okuma kaydı',
  notes: 'Not',
  quizAttempts: 'Test',
  quizAnswers: 'Cevap',
  media: 'Fotoğraf',
  meta: 'Uygulama ayarı',
}

/** Gerçek ölçümler: kişisel veri (JSON boyutu), medya (Blob boyutu), tarayıcı tahmini */
function useStorage() {
  const [estimate, setEstimate] = useState<{ usage?: number; quota?: number; persisted?: boolean }>({})
  const personal = useLiveQuery(
    async () => {
      const tables = ['profile', 'preferences', 'bookmarks', 'collections', 'collectionArticles', 'readingQueue', 'readingProgress', 'notes', 'quizAttempts', 'quizAnswers', 'meta'] as const
      let bytes = 0
      let rows = 0
      for (const t of tables) {
        const all = await db.table(t).toArray()
        rows += all.length
        bytes += new Blob([JSON.stringify(all)]).size
      }
      const media = await db.media.toArray()
      return { bytes, rows, mediaBytes: media.reduce((n, m) => n + m.size, 0), mediaCount: media.length }
    },
    [],
    undefined,
  )
  useEffect(() => {
    void (async () => {
      const usage = await navigator.storage?.estimate?.().catch(() => undefined)
      const persisted = await navigator.storage?.persisted?.().catch(() => undefined)
      setEstimate({ usage: usage?.usage, quota: usage?.quota, persisted })
    })()
  }, [personal])
  return { personal, estimate }
}

export function DataPage() {
  const { personal, estimate } = useStorage()
  const lastBackup = useLiveQuery(() => getMeta<string | null>('last-backup', null), [], null)
  const toast = useToast()
  const backupSheet = useSheet('yedek-olustur')
  const restoreSheet = useSheet('yedek-geri-yukle')
  const deleteSheet = useSheet('verileri-sil')
  const empty = personal !== undefined && personal.rows === 0 && personal.mediaCount === 0

  return (
    <div className="pb-12">
      <PageHeader
        title="Verilerim"
        description="Ufuk’ta hesap yoktur. Tüm kişisel verilerin bu tarayıcının yerel deposunda (IndexedDB) tutulur ve hiçbir sunucuya gönderilmez. Analitik veya izleme kullanılmaz."
        fallback="/profil"
      />

      <section aria-labelledby="depolama" className="mx-[17px] mt-6 rounded-[17px] border border-line-soft bg-surface px-5 py-4 shadow-card md:mx-0">
        <h2 id="depolama" className="text-[18px] font-[600]">
          Depolama
        </h2>
        <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-[14.5px]">
          <dt className="text-ink-soft">Kişisel kayıtlar</dt>
          <dd className="text-right text-ink">{personal ? `${personal.rows} kayıt · ${formatBytes(personal.bytes)}` : '…'}</dd>
          <dt className="text-ink-soft">Fotoğraflar</dt>
          <dd className="text-right text-ink">{personal ? `${personal.mediaCount} · ${formatBytes(personal.mediaBytes)}` : '…'}</dd>
          <dt className="text-ink-soft">Tarayıcının toplam kullanım tahmini</dt>
          <dd className="text-right text-ink">{estimate.usage !== undefined ? formatBytes(estimate.usage) : 'Ölçülemiyor'}</dd>
          <dt className="text-ink-soft">Son yedek</dt>
          <dd className="text-right text-ink">{lastBackup ? formatDateTime(lastBackup) : 'Hiç alınmadı'}</dd>
        </dl>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          Toplam kullanım; uygulama dosyaları, çevrimdışı önbellek ve görselleri de içeren, tarayıcının verdiği yaklaşık bir değerdir. Tarayıcılar (özellikle iOS ve
          Android’de) depolama alanı azaldığında veya uygulama uzun süre açılmadığında yerel verileri silebilir; kalıcı saklama garanti edilmez. Düzenli yedek almanı
          öneririz.
          {estimate.persisted ? ' Bu tarayıcı kalıcı depolama izni vermiş.' : ''}
        </p>
      </section>

      <div className="mx-[17px] mt-5 grid gap-3 sm:grid-cols-2 md:mx-0">
        <button type="button" onClick={backupSheet.show} className={`${btn.primary} h-14`}>
          <DownloadIcon size={19} /> Yedek oluştur
        </button>
        <button type="button" onClick={restoreSheet.show} className={`${btn.secondary} h-14`}>
          <UploadIcon size={19} /> Yedekten geri yükle
        </button>
      </div>

      <OfflinePrep />

      <section aria-labelledby="icerik-bilgisi" className="mx-[17px] mt-8 md:mx-0">
        <h2 id="icerik-bilgisi" className="text-[18px] font-[600]">
          Statik içerik
        </h2>
        <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">
          {contentManifest.articleCount} makale ve {contentManifest.questionCount} soru uygulamanın içinde gelir; kişisel verilerinden ayrı tutulur ve yedeğe dahil edilmez.
          İçerik sürümü: {contentManifest.contentHash}.
        </p>
      </section>

      <section aria-labelledby="sil" className="mx-[17px] mt-8 rounded-[17px] border border-[#ecd3ca] px-5 py-4 md:mx-0">
        <h2 id="sil" className="text-[18px] font-[600] text-[#7d3222]">
          Tüm verilerimi sil
        </h2>
        <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">Profil, fotoğraf, kaydedilenler, koleksiyonlar, notlar, geçmiş ve test sonuçları bu cihazdan silinir.</p>
        <button type="button" disabled={empty} onClick={deleteSheet.show} className={`${btn.ghost} mt-2 px-0 text-[#9b3b2a] disabled:opacity-40`}>
          <TrashIcon size={18} /> Verileri sil…
        </button>
      </section>

      <BackupSheet open={backupSheet.open} onClose={backupSheet.close} onDone={() => toast.show('Yedek indirildi')} />
      <RestoreSheet open={restoreSheet.open} onClose={restoreSheet.close} />
      <DeleteAllSheet open={deleteSheet.open} onClose={deleteSheet.close} onBackup={() => backupSheet.show()} />
    </div>
  )
}

function PasswordFields({ password, setPassword, confirm, setConfirm }: { password: string; setPassword: (s: string) => void; confirm?: string; setConfirm?: (s: string) => void }) {
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="yedek-parola" className="text-[14px] font-medium text-ink-soft">
          Parola
        </label>
        <input
          id="yedek-parola"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 h-12 w-full rounded-[14px] border border-line bg-surface px-4 text-[16px] focus:border-line-strong focus:outline-none"
        />
      </div>
      {setConfirm && (
        <div>
          <label htmlFor="yedek-parola-2" className="text-[14px] font-medium text-ink-soft">
            Parolayı tekrar yaz
          </label>
          <input
            id="yedek-parola-2"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1 h-12 w-full rounded-[14px] border border-line bg-surface px-4 text-[16px] focus:border-line-strong focus:outline-none"
          />
        </div>
      )}
    </div>
  )
}

export function BackupSheet({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const [encrypt, setEncrypt] = useState(false)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    if (!open) {
      setPassword('')
      setConfirm('')
      setError(null)
    }
  }, [open])
  const valid = !encrypt || (password.length >= 8 && password === confirm)
  return (
    <Sheet open={open} onClose={onClose} busy={busy} title="Yedek oluştur" description="Tüm kişisel verilerin tek bir .ufukbackup dosyasına yazılır ve cihazına indirilir.">
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (!valid) return
          setBusy(true)
          setError(null)
          try {
            const blob = await createBackup(encrypt ? password : undefined)
            downloadBlob(blob, backupFilename(new Date(), encrypt))
            await markBackupDone()
            onDone()
            onClose()
          } catch (err) {
            setError(err instanceof BackupError ? err.message : 'Yedek oluşturulamadı.')
          } finally {
            setBusy(false)
            setPassword('')
            setConfirm('')
          }
        }}
      >
        <label className="flex min-h-[56px] items-center justify-between gap-4 rounded-[16px] border border-line-soft bg-surface px-4">
          <span className="flex items-center gap-3">
            <LockIcon size={20} className="text-bronze" />
            <span>
              <span className="block text-[15.5px] font-medium text-ink">Parola ile şifrele</span>
              <span className="block text-[13px] text-ink-soft">AES-256-GCM · PBKDF2-SHA256 (600.000 tur)</span>
            </span>
          </span>
          <input type="checkbox" role="switch" checked={encrypt} onChange={(e) => setEncrypt(e.target.checked)} className="h-6 w-11 accent-[#a77b51]" />
        </label>
        {encrypt && (
          <div className="mt-4">
            <PasswordFields password={password} setPassword={setPassword} confirm={confirm} setConfirm={setConfirm} />
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
              En az 8 karakter. Parola hiçbir yerde saklanmaz; unutursan bu yedek açılamaz.
              {password && confirm && password !== confirm ? ' Parolalar eşleşmiyor.' : ''}
            </p>
          </div>
        )}
        {!encrypt && <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">Şifresiz yedek, dosyaya erişen herkes tarafından okunabilir. Güvenli bir yerde sakla.</p>}
        {error && (
          <p role="alert" className="mt-3 text-[14px] text-[#9b3b2a]">
            {error}
          </p>
        )}
        <button type="submit" disabled={!valid || busy} className={`${btn.primary} mt-5 w-full`}>
          {busy ? 'Hazırlanıyor…' : 'Yedeği indir'}
        </button>
      </form>
    </Sheet>
  )
}

function RestoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [needsPassword, setNeedsPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [plan, setPlan] = useState<RestorePlan | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [safety, setSafety] = useState(true)
  const [consent, setConsent] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()
  useBusy('geri-yukleme', open && (busy || plan !== null))

  const reset = () => {
    setFile(null)
    setNeedsPassword(false)
    setPassword('')
    setPlan(null)
    setError(null)
    setConsent(false)
    if (inputRef.current) inputRef.current.value = ''
  }
  useEffect(() => {
    if (!open) reset()
  }, [open])

  const analyze = async (f: File, pw?: string) => {
    setBusy(true)
    setError(null)
    try {
      const p = await readBackup(f, pw, new Set(catalog.map((a) => a.id)))
      setPlan(p)
      setNeedsPassword(false)
    } catch (e) {
      if (e instanceof BackupError && e.message === 'PAROLA_GEREKLI') setNeedsPassword(true)
      else setError(e instanceof BackupError ? e.message : 'Yedek okunamadı.')
    } finally {
      setBusy(false)
      setPassword('')
    }
  }

  const restore = async () => {
    if (!plan) return
    setBusy(true)
    setError(null)
    try {
      if (safety) {
        const current = await createBackup()
        downloadBlob(current, `ufuk-guvenlik-yedegi-${new Date().toISOString().slice(0, 10)}.ufukbackup`)
      }
      await applyRestore(plan)
      toast.show('Yedek geri yüklendi')
      onClose()
    } catch {
      setError('Geri yükleme tamamlanamadı. Mevcut verilerin değiştirilmedi.')
    } finally {
      setBusy(false)
    }
  }

  const c = plan?.manifest.counts ?? {}
  return (
    <Sheet open={open} onClose={onClose} busy={busy} title="Yedekten geri yükle" description="Önce dosya doğrulanır ve bir özet gösterilir. Onay vermeden hiçbir veri değişmez.">
      {!plan && (
        <>
          <label className={`${btn.secondary} w-full cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bronze`}>
            <UploadIcon size={19} /> {file ? file.name : '.ufukbackup dosyası seç'}
            <input
              ref={inputRef}
              type="file"
              accept=".ufukbackup,application/octet-stream,application/zip"
              className="ufuk-sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (!f) return
                setFile(f)
                void analyze(f)
              }}
            />
          </label>
          {needsPassword && file && (
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault()
                void analyze(file, password)
              }}
            >
              <p className="mb-2 text-[14px] text-ink-soft">Bu yedek şifreli. Parolasını gir.</p>
              <PasswordFields password={password} setPassword={setPassword} />
              <button type="submit" disabled={!password || busy} className={`${btn.primary} mt-3 w-full`}>
                {busy ? 'Çözülüyor…' : 'Aç'}
              </button>
            </form>
          )}
          {busy && !needsPassword && <p className="mt-3 text-[14px] text-ink-soft">Doğrulanıyor…</p>}
        </>
      )}

      {plan && (
        <div>
          <p className="text-[14.5px] text-ink-body">
            Oluşturulma: {formatDateTime(plan.manifest.createdAt)} · Ufuk {plan.manifest.appVersion}
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[14px] text-ink-soft">
            {Object.entries(TABLE_LABELS)
              .filter(([k]) => (c[k] ?? 0) > 0 && k !== 'meta' && k !== 'preferences')
              .map(([k, label]) => (
                <li key={k}>
                  {label}: <span className="text-ink">{c[k]}</span>
                </li>
              ))}
          </ul>
          {plan.data.profile[0]?.name && <p className="mt-2 text-[14px] text-ink-soft">Profil adı: {plan.data.profile[0].name}</p>}
          {plan.unknownArticles > 0 && (
            <p className="mt-2 text-[13px] text-ink-muted">{plan.unknownArticles} kayıt bu sürümde bulunmayan makalelere ait; korunur ama listelerde gösterilmez.</p>
          )}
          <p className="mt-4 rounded-[14px] bg-[#f6ebe6] px-4 py-3 text-[14px] leading-relaxed text-[#6f2c1f]">
            Geri yükleme bu cihazdaki TÜM kişisel verilerini bu yedektekilerle değiştirir.
          </p>
          <label className="mt-3 flex items-start gap-3 text-[14px] text-ink">
            <input type="checkbox" checked={safety} onChange={(e) => setSafety(e.target.checked)} className="mt-1 h-5 w-5 accent-[#a77b51]" />
            Önce mevcut verilerimin güvenlik yedeğini indir
          </label>
          <label className="mt-2 flex items-start gap-3 text-[14px] text-ink">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 accent-[#a77b51]" />
            Mevcut verilerimin değiştirileceğini anlıyorum
          </label>
          {!locksSupported && (
            <p className="mt-2 text-[12.5px] text-ink-muted">Bu tarayıcı sekmeler arası kilit desteklemiyor; geri yükleme sırasında Ufuk’u başka sekmede kullanma.</p>
          )}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={reset} disabled={busy} className={`${btn.secondary} flex-1`}>
              Vazgeç
            </button>
            <button type="button" onClick={() => void restore()} disabled={!consent || busy} className={`${btn.primary} flex-1`}>
              {busy ? 'Geri yükleniyor…' : 'Geri yükle'}
            </button>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-[14px] leading-relaxed text-[#9b3b2a]">
          {error}
        </p>
      )}
    </Sheet>
  )
}

function DeleteAllSheet({ open, onClose, onBackup }: { open: boolean; onClose: () => void; onBackup: () => void }) {
  const [step, setStep] = useState<1 | 2>(1)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  useEffect(() => {
    if (!open) {
      setStep(1)
      setTyped('')
    }
  }, [open])
  const WORD = 'SİL'
  return (
    <Sheet open={open} onClose={onClose} busy={busy} title="Tüm veriler silinsin mi?" description="Bu işlem geri alınamaz. Silmeden önce yedek almanı öneririz.">
      {step === 1 ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              onClose()
              window.setTimeout(onBackup, 50)
            }}
            className={btn.primary}
          >
            <DownloadIcon size={18} /> Önce yedek al
          </button>
          <button type="button" onClick={() => setStep(2)} className={btn.secondary}>
            Yedek almadan devam et
          </button>
        </div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (typed.trim().toLocaleUpperCase('tr-TR') !== WORD) return
            setBusy(true)
            try {
              await deleteAllPersonalData()
              toast.show('Tüm kişisel veriler silindi')
              onClose()
            } finally {
              setBusy(false)
            }
          }}
        >
          <label htmlFor="sil-onay" className="text-[14.5px] text-ink">
            Onaylamak için <strong>{WORD}</strong> yaz:
          </label>
          <input
            id="sil-onay"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            className="mt-2 h-12 w-full rounded-[14px] border border-line bg-surface px-4 text-[16px] focus:border-line-strong focus:outline-none"
          />
          <button type="submit" disabled={typed.trim().toLocaleUpperCase('tr-TR') !== WORD || busy} className={`${btn.danger} mt-4 w-full`}>
            {busy ? 'Siliniyor…' : 'Kalıcı olarak sil'}
          </button>
        </form>
      )}
    </Sheet>
  )
}

