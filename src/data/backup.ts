/**
 * .ufukbackup — yerel yedekleme ve güvenli geri yükleme.
 *
 * Biçim (ayrıntı: docs/BACKUP_FORMAT.md):
 *   Şifresiz: ZIP arşivi
 *     manifest.json  — biçim, sürümler, sayılar ve her dosyanın SHA-256 özeti
 *     data.json      — kişisel tablolar (medya hariç)
 *     media/<id>.<ext> — profil fotoğrafı gibi ikili dosyalar
 *   Şifreli: "UFUKENC1" (8 bayt) + başlık uzunluğu (4 bayt, big-endian)
 *     + JSON başlık {kdf, iterations, salt, cipher, iv} + AES-GCM şifreli ZIP.
 *     Başlıkta kişisel veri bulunmaz. Parola hiçbir yerde saklanmaz.
 *
 * Geri yükleme girdisi güvenilmez kabul edilir: boyut, biçim, sürüm, yol,
 * yinelenen giriş, gerçek açılmış bayt sayısı, SHA-256, şema, kimlik
 * benzersizliği, ilişkiler ve medya imzaları doğrulanır. Veriler yalnızca
 * kullanıcı onayından sonra, tek bir IndexedDB işlemi içinde değiştirilir.
 */
import { Unzip, UnzipInflate, zipSync, type Unzipped } from 'fflate'
import { z } from 'zod'
import { CATEGORY_IDS, OPTION_IDS } from '../content/core'
import { APP_VERSION } from '../lib/version'
import { sniffImageType } from './photo'
import { broadcast, db, PERSONAL_TABLES, SCHEMA_VERSION, setMeta, nowIso, type MediaRecord } from './db'

export const BACKUP_FORMAT = 'ufuk-backup'
export const BACKUP_FORMAT_VERSION = 1
const MAGIC = new TextEncoder().encode('UFUKENC1')

export const RESTORE_LIMITS = {
  fileBytes: 200 * 1024 * 1024,
  totalUnzipped: 300 * 1024 * 1024,
  dataJson: 60 * 1024 * 1024,
  mediaFile: 8 * 1024 * 1024,
  entries: 500,
  rows: 200_000,
  pbkdf2MaxIterations: 5_000_000,
} as const

export const KDF_ITERATIONS = 600_000

export class BackupError extends Error {}

// ---------------------------------------------------------------- yardımcılar
const enc = new TextEncoder()
const dec = new TextDecoder('utf-8', { fatal: true })

export async function sha256Hex(data: Uint8Array): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', data as BufferSource)
  return Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, '0')).join('')
}
function b64(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}
function unb64(s: string): Uint8Array {
  const bin = atob(s)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}
const EXT: Record<MediaRecord['type'], string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }

// ---------------------------------------------------------------- şema
const iso = z.string().min(10).max(40)
const id = z.string().min(1).max(80).regex(/^[A-Za-z0-9_-]+$/)
const articleId = z.string().min(1).max(120).regex(/^[a-z0-9-]+$/)
const title = z.string().max(300)
const categoryId = z.enum(CATEGORY_IDS)

const dataSchema = z.strictObject({
  profile: z
    .array(
      z.strictObject({
        key: z.literal('me'),
        name: z.string().max(40),
        bio: z.string().max(160),
        avatarMediaId: id.optional(),
        interests: z.array(categoryId).max(CATEGORY_IDS.length),
        createdAt: iso,
        updatedAt: iso,
      }),
    )
    .max(1),
  preferences: z
    .array(
      z.strictObject({
        key: z.literal('prefs'),
        fontScale: z.enum(['kucuk', 'normal', 'buyuk']),
        lineSpacing: z.enum(['normal', 'genis']),
        personalize: z.boolean(),
        backupReminderDays: z.union([z.literal(0), z.literal(7), z.literal(14), z.literal(30)]),
      }),
    )
    .max(1),
  bookmarks: z.array(z.strictObject({ articleId, articleTitle: title, addedAt: iso })),
  collections: z.array(z.strictObject({ id, name: z.string().min(1).max(60), createdAt: iso, updatedAt: iso })).max(100),
  collectionArticles: z.array(z.strictObject({ collectionId: id, articleId, articleTitle: title, addedAt: iso })),
  readingQueue: z.array(z.strictObject({ articleId, articleTitle: title, addedAt: iso })),
  readingProgress: z.array(
    z.strictObject({
      articleId,
      articleTitle: title,
      status: z.enum(['reading', 'completed']),
      position: z.number().min(0).max(1),
      maxPosition: z.number().min(0).max(1),
      activeMs: z.number().int().min(0).max(1e10),
      startedAt: iso,
      updatedAt: iso,
      completedAt: iso.optional(),
      markedManually: z.boolean().optional(),
    }),
  ),
  notes: z.array(z.strictObject({ id, articleId, articleTitle: title, text: z.string().min(1).max(2000), createdAt: iso, updatedAt: iso })),
  quizAttempts: z.array(
    z.strictObject({
      id,
      mode: z.enum(['makale', 'kategori', 'gunluk', 'karisik', 'tekrar']),
      scope: z.string().min(1).max(120),
      title: z.string().max(300),
      questionIds: z.array(id).max(100),
      optionOrder: z.record(id, z.array(z.enum(OPTION_IDS)).max(4)),
      status: z.enum(['in-progress', 'completed', 'abandoned']),
      currentIndex: z.number().int().min(0).max(100),
      startedAt: iso,
      updatedAt: iso,
      finishedAt: iso.optional(),
      correctCount: z.number().int().min(0).max(100).optional(),
    }),
  ),
  quizAnswers: z.array(
    z.strictObject({
      attemptId: id,
      questionId: id,
      articleId,
      categoryId,
      selectedOptionId: z.enum(OPTION_IDS),
      correct: z.boolean(),
      answeredAt: iso,
    }),
  ),
  media: z.array(
    z.strictObject({
      id,
      type: z.enum(['image/webp', 'image/jpeg', 'image/png']),
      size: z.number().int().min(1).max(RESTORE_LIMITS.mediaFile),
      width: z.number().int().min(1).max(4096),
      height: z.number().int().min(1).max(4096),
      createdAt: iso,
      path: z.string().regex(/^media\/[A-Za-z0-9_-]+\.(webp|jpg|png)$/),
    }),
  ),
  meta: z.array(z.strictObject({ key: z.string().min(1).max(80).regex(/^[a-z0-9:_-]+$/), value: z.json() })).max(200),
})
export type BackupData = z.infer<typeof dataSchema>

const manifestSchema = z.strictObject({
  format: z.literal(BACKUP_FORMAT),
  formatVersion: z.number().int().min(1),
  appVersion: z.string().max(40),
  schemaVersion: z.number().int().min(1),
  createdAt: iso,
  counts: z.record(z.string().max(40), z.number().int().min(0)),
  files: z.array(z.strictObject({ path: z.string().max(200), size: z.number().int().min(0), sha256: z.string().regex(/^[a-f0-9]{64}$/) })).max(RESTORE_LIMITS.entries),
})
export type BackupManifest = z.infer<typeof manifestSchema>

/** Yedekte saklanmayan meta anahtarları (cihaza özgü) */
const DEVICE_META = new Set(['install-dismissed'])

// ---------------------------------------------------------------- dışa aktarım
export async function collectData(): Promise<{ data: BackupData; media: Map<string, Uint8Array> }> {
  return db.transaction('r', PERSONAL_TABLES.map((t) => db.table(t)), async () => {
    const media = new Map<string, Uint8Array>()
    const mediaRows: BackupData['media'] = []
    for (const m of await db.media.toArray()) {
      const path = `media/${m.id}.${EXT[m.type]}`
      media.set(path, new Uint8Array(await m.blob.arrayBuffer()))
      mediaRows.push({ id: m.id, type: m.type, size: m.size, width: m.width, height: m.height, createdAt: m.createdAt, path })
    }
    const data: BackupData = {
      profile: await db.profile.toArray(),
      preferences: await db.preferences.toArray(),
      bookmarks: await db.bookmarks.toArray(),
      collections: await db.collections.toArray(),
      collectionArticles: await db.collectionArticles.toArray(),
      readingQueue: await db.readingQueue.toArray(),
      readingProgress: await db.readingProgress.toArray(),
      notes: await db.notes.toArray(),
      quizAttempts: await db.quizAttempts.toArray(),
      quizAnswers: await db.quizAnswers.toArray(),
      media: mediaRows,
      meta: (await db.meta.toArray()).filter((m) => !DEVICE_META.has(m.key)) as BackupData['meta'],
    }
    return { data, media }
  })
}

export function countsOf(data: BackupData): Record<string, number> {
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, (v as unknown[]).length]))
}

export async function createBackup(password?: string): Promise<Blob> {
  const { data, media } = await collectData()
  const dataBytes = enc.encode(JSON.stringify(data))
  const files: Record<string, Uint8Array> = { 'data.json': dataBytes }
  for (const [p, b] of media) files[p] = b
  const manifest: BackupManifest = {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    appVersion: APP_VERSION,
    schemaVersion: SCHEMA_VERSION,
    createdAt: nowIso(),
    counts: countsOf(data),
    files: await Promise.all(Object.entries(files).map(async ([path, b]) => ({ path, size: b.length, sha256: await sha256Hex(b) }))),
  }
  // Medya zaten sıkıştırılmış: yeniden sıkıştırma (level 0)
  const zip = zipSync(
    {
      'manifest.json': [enc.encode(JSON.stringify(manifest, null, 2)), { level: 6 }],
      ...Object.fromEntries(Object.entries(files).map(([p, b]) => [p, [b, { level: p === 'data.json' ? 6 : 0 }]])),
    },
    { mtime: new Date('2000-01-01T00:00:00Z') },
  )
  const out = password ? await encrypt(zip, password) : zip
  return new Blob([out as BlobPart], { type: 'application/octet-stream' })
}

export function backupFilename(date = new Date(), encrypted = false): string {
  const d = date.toISOString().slice(0, 10)
  return `ufuk-yedek-${d}${encrypted ? '-sifreli' : ''}.ufukbackup`
}

// ---------------------------------------------------------------- şifreleme
async function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function encrypt(plain: Uint8Array, password: string): Promise<Uint8Array> {
  if (password.length < 8) throw new BackupError('Parola en az 8 karakter olmalı.')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(password, salt, KDF_ITERATIONS)
  const header = enc.encode(JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', iterations: KDF_ITERATIONS, salt: b64(salt), cipher: 'AES-256-GCM', iv: b64(iv) }))
  // Başlık, ek doğrulanmış veri (AAD) olarak bağlanır: değiştirilirse çözme başarısız olur
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource, additionalData: header as BufferSource }, key, plain as BufferSource))
  const out = new Uint8Array(MAGIC.length + 4 + header.length + ct.length)
  out.set(MAGIC, 0)
  new DataView(out.buffer).setUint32(MAGIC.length, header.length)
  out.set(header, MAGIC.length + 4)
  out.set(ct, MAGIC.length + 4 + header.length)
  return out
}

export function isEncrypted(bytes: Uint8Array): boolean {
  return bytes.length > MAGIC.length + 4 && MAGIC.every((b, i) => bytes[i] === b)
}

export async function decrypt(bytes: Uint8Array, password: string): Promise<Uint8Array> {
  const len = new DataView(bytes.buffer, bytes.byteOffset).getUint32(MAGIC.length)
  if (len > 4096 || MAGIC.length + 4 + len >= bytes.length) throw new BackupError('Şifreli yedek başlığı geçersiz.')
  const headerBytes = bytes.subarray(MAGIC.length + 4, MAGIC.length + 4 + len)
  let header: { v: number; kdf: string; iterations: number; salt: string; cipher: string; iv: string }
  try {
    header = JSON.parse(dec.decode(headerBytes))
  } catch {
    throw new BackupError('Şifreli yedek başlığı okunamadı.')
  }
  if (header.v !== 1 || header.kdf !== 'PBKDF2-SHA256' || header.cipher !== 'AES-256-GCM') throw new BackupError('Desteklenmeyen şifreleme biçimi.')
  if (!Number.isInteger(header.iterations) || header.iterations < 100_000 || header.iterations > RESTORE_LIMITS.pbkdf2MaxIterations)
    throw new BackupError('Şifreleme parametreleri geçersiz.')
  const salt = unb64(header.salt)
  const iv = unb64(header.iv)
  if (salt.length !== 16 || iv.length !== 12) throw new BackupError('Şifreleme parametreleri geçersiz.')
  const key = await deriveKey(password, salt, header.iterations)
  try {
    const pt = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource, additionalData: headerBytes as BufferSource },
      key,
      bytes.subarray(MAGIC.length + 4 + len) as BufferSource,
    )
    return new Uint8Array(pt)
  } catch {
    throw new BackupError('Parola yanlış ya da dosya değiştirilmiş.')
  }
}

// ---------------------------------------------------------------- güvenli açma
const ALLOWED_PATH = /^(manifest\.json|data\.json|media\/[A-Za-z0-9_-]+\.(webp|jpg|png))$/

/**
 * ZIP'i akış hâlinde açar ve GERÇEK açılmış bayt sayısını sayar (başlıktaki
 * boyut bilgisine güvenilmez). Sınır aşılırsa işlem durdurulur.
 */
export function safeUnzip(zip: Uint8Array): Unzipped {
  const out: Unzipped = {}
  const seen = new Set<string>()
  let total = 0
  let entries = 0
  let error: BackupError | null = null
  const unzip = new Unzip((file) => {
    if (error) return
    entries++
    const name = file.name
    if (entries > RESTORE_LIMITS.entries) error = new BackupError('Yedek çok fazla dosya içeriyor.')
    else if (!ALLOWED_PATH.test(name)) error = new BackupError(`Beklenmeyen dosya yolu: ${name.slice(0, 80)}`)
    else if (seen.has(name)) error = new BackupError(`Yinelenen dosya: ${name}`)
    if (error) {
      file.terminate()
      return
    }
    seen.add(name)
    const limit = name === 'data.json' ? RESTORE_LIMITS.dataJson : name === 'manifest.json' ? 256 * 1024 : RESTORE_LIMITS.mediaFile
    const chunks: Uint8Array[] = []
    let size = 0
    file.ondata = (err, chunk, final) => {
      if (error) return
      if (err) {
        error = new BackupError('Arşiv bozuk.')
        return
      }
      size += chunk.length
      total += chunk.length
      if (size > limit || total > RESTORE_LIMITS.totalUnzipped) {
        error = new BackupError('Yedekteki bir dosya izin verilen boyutu aşıyor.')
        file.terminate()
        return
      }
      chunks.push(chunk)
      if (final) {
        const buf = new Uint8Array(size)
        let o = 0
        for (const c of chunks) {
          buf.set(c, o)
          o += c.length
        }
        out[name] = buf
      }
    }
    file.start()
  })
  unzip.register(UnzipInflate)
  const STEP = 64 * 1024
  try {
    for (let i = 0; i < zip.length && !error; i += STEP) unzip.push(zip.subarray(i, i + STEP), i + STEP >= zip.length)
  } catch {
    throw new BackupError('Arşiv açılamadı.')
  }
  if (error) throw error
  return out
}

// ---------------------------------------------------------------- doğrulama
export interface RestorePlan {
  manifest: BackupManifest
  data: BackupData
  media: Map<string, Uint8Array>
  /** Katalogda bulunmayan makalelere bağlı kayıt sayısı (yine de geri yüklenir) */
  unknownArticles: number
}

export async function readBackup(file: Blob, password?: string, knownArticleIds?: Set<string>): Promise<RestorePlan> {
  if (file.size === 0) throw new BackupError('Dosya boş.')
  if (file.size > RESTORE_LIMITS.fileBytes) throw new BackupError('Yedek dosyası çok büyük (en fazla 200 MB).')
  let bytes = new Uint8Array(await file.arrayBuffer())
  if (isEncrypted(bytes)) {
    if (!password) throw new BackupError('PAROLA_GEREKLI')
    bytes = new Uint8Array(await decrypt(bytes, password))
  }
  if (!(bytes[0] === 0x50 && bytes[1] === 0x4b)) throw new BackupError('Bu dosya bir Ufuk yedeği değil.')
  const files = safeUnzip(bytes)

  const manifestBytes = files['manifest.json']
  if (!manifestBytes) throw new BackupError('Yedekte manifest.json yok.')
  let manifestRaw: unknown
  try {
    manifestRaw = JSON.parse(dec.decode(manifestBytes))
  } catch {
    throw new BackupError('manifest.json okunamadı.')
  }
  const mp = manifestSchema.safeParse(manifestRaw)
  if (!mp.success) throw new BackupError('Yedek biçimi tanınmadı.')
  const manifest = mp.data
  if (manifest.formatVersion > BACKUP_FORMAT_VERSION) throw new BackupError('Bu yedek Ufuk’un daha yeni bir sürümüyle oluşturulmuş. Önce uygulamayı güncelle.')
  if (manifest.schemaVersion > SCHEMA_VERSION) throw new BackupError('Bu yedeğin veri şeması bu sürümden daha yeni.')

  // Her dosya manifestte olmalı ve özeti tutmalı; manifestte olup eksik olan dosya da hatadır
  const listed = new Map(manifest.files.map((f) => [f.path, f]))
  if (listed.size !== manifest.files.length) throw new BackupError('Manifestte yinelenen dosya var.')
  for (const name of Object.keys(files)) if (name !== 'manifest.json' && !listed.has(name)) throw new BackupError(`Manifestte olmayan dosya: ${name}`)
  for (const f of manifest.files) {
    const b = files[f.path]
    if (!b) throw new BackupError(`Eksik dosya: ${f.path}`)
    if (b.length !== f.size || (await sha256Hex(b)) !== f.sha256) throw new BackupError(`Bütünlük doğrulaması başarısız: ${f.path}`)
  }

  const dataBytes = files['data.json']
  if (!dataBytes) throw new BackupError('Yedekte data.json yok.')
  let raw: unknown
  try {
    raw = JSON.parse(dec.decode(dataBytes))
  } catch {
    throw new BackupError('data.json okunamadı.')
  }
  const dp = dataSchema.safeParse(raw)
  if (!dp.success) throw new BackupError(`Yedek verisi doğrulanamadı (${dp.error.issues[0]?.path.join('.') ?? 'şema'}).`)
  const data = dp.data
  const rows = Object.values(data).reduce((n, v) => n + (v as unknown[]).length, 0)
  if (rows > RESTORE_LIMITS.rows) throw new BackupError('Yedek çok fazla kayıt içeriyor.')

  validateRelations(data)

  const media = new Map<string, Uint8Array>()
  for (const m of data.media) {
    const b = files[m.path]
    if (!b) throw new BackupError(`Medya dosyası eksik: ${m.path}`)
    if (b.length !== m.size) throw new BackupError(`Medya boyutu tutarsız: ${m.path}`)
    if (sniffImageType(b) !== m.type) throw new BackupError(`Medya türü doğrulanamadı: ${m.path}`)
    media.set(m.id, b)
  }

  let unknownArticles = 0
  if (knownArticleIds) {
    for (const t of [data.bookmarks, data.readingQueue, data.readingProgress, data.notes, data.collectionArticles])
      for (const r of t) if (!knownArticleIds.has(r.articleId)) unknownArticles++
  }
  return { manifest, data, media, unknownArticles }
}

function assertUnique<T>(rows: T[], key: (r: T) => string, label: string) {
  const s = new Set<string>()
  for (const r of rows) {
    const k = key(r)
    if (s.has(k)) throw new BackupError(`Yinelenen kayıt (${label}).`)
    s.add(k)
  }
}

export function validateRelations(d: BackupData) {
  assertUnique(d.bookmarks, (r) => r.articleId, 'kaydedilenler')
  assertUnique(d.collections, (r) => r.id, 'koleksiyonlar')
  assertUnique(d.collectionArticles, (r) => `${r.collectionId}|${r.articleId}`, 'koleksiyon makaleleri')
  assertUnique(d.readingQueue, (r) => r.articleId, 'okuma listesi')
  assertUnique(d.readingProgress, (r) => r.articleId, 'okuma geçmişi')
  assertUnique(d.notes, (r) => r.id, 'notlar')
  assertUnique(d.quizAttempts, (r) => r.id, 'testler')
  assertUnique(d.quizAnswers, (r) => `${r.attemptId}|${r.questionId}`, 'cevaplar')
  assertUnique(d.media, (r) => r.id, 'medya')
  assertUnique(d.media, (r) => r.path, 'medya yolu')
  assertUnique(d.meta, (r) => r.key, 'meta')
  const cols = new Set(d.collections.map((c) => c.id))
  for (const ca of d.collectionArticles) if (!cols.has(ca.collectionId)) throw new BackupError('Koleksiyon bağlantısı var olmayan bir koleksiyona işaret ediyor.')
  const attempts = new Map(d.quizAttempts.map((a) => [a.id, a]))
  for (const a of d.quizAnswers) {
    const att = attempts.get(a.attemptId)
    if (!att) throw new BackupError('Cevap kaydı var olmayan bir teste işaret ediyor.')
    if (!att.questionIds.includes(a.questionId)) throw new BackupError('Cevap kaydı testte olmayan bir soruya işaret ediyor.')
  }
  for (const a of d.quizAttempts) if (a.currentIndex > a.questionIds.length) throw new BackupError('Test ilerlemesi tutarsız.')
  const mediaIds = new Set(d.media.map((m) => m.id))
  const avatar = d.profile[0]?.avatarMediaId
  if (avatar && !mediaIds.has(avatar)) throw new BackupError('Profil fotoğrafı yedekte bulunamadı.')
}

// ---------------------------------------------------------------- geri yükleme
/**
 * Mevcut kişisel verilerin TAMAMINI yedektekilerle değiştirir. Tek bir
 * IndexedDB işlemi kullanılır: herhangi bir adım başarısız olursa işlem
 * geri alınır ve önceki veriler aynen kalır. Diğer sekmeler özel kilit
 * süresince yazamaz (Web Locks destekleniyorsa).
 */
export async function applyRestore(plan: RestorePlan): Promise<void> {
  const run = async () => {
    broadcast({ type: 'restoring' })
    await db.transaction('rw', PERSONAL_TABLES.map((t) => db.table(t)), async () => {
      for (const t of PERSONAL_TABLES) await db.table(t).clear()
      const d = plan.data
      await db.profile.bulkAdd(d.profile)
      await db.preferences.bulkAdd(d.preferences)
      await db.bookmarks.bulkAdd(d.bookmarks)
      await db.collections.bulkAdd(d.collections)
      await db.collectionArticles.bulkAdd(d.collectionArticles)
      await db.readingQueue.bulkAdd(d.readingQueue)
      await db.readingProgress.bulkAdd(d.readingProgress)
      await db.notes.bulkAdd(d.notes)
      await db.quizAttempts.bulkAdd(d.quizAttempts)
      await db.quizAnswers.bulkAdd(d.quizAnswers)
      await db.media.bulkAdd(
        d.media.map((m) => {
          const bytes = plan.media.get(m.id)
          if (!bytes) throw new BackupError(`Medya verisi eksik: ${m.id}`)
          return {
          id: m.id,
          type: m.type,
          size: m.size,
          width: m.width,
          height: m.height,
          createdAt: m.createdAt,
            blob: new Blob([bytes as BlobPart], { type: m.type }),
          }
        }),
      )
      await db.meta.bulkAdd(d.meta.map((m) => ({ key: m.key, value: m.value })))
      await db.meta.put({ key: 'last-restore', value: nowIso() })
    })
    broadcast({ type: 'replaced' })
  }
  if (typeof navigator !== 'undefined' && 'locks' in navigator) await navigator.locks.request('ufuk-data', { mode: 'exclusive' }, run)
  else await run()
}

/** Tüm kişisel verileri siler (iki aşamalı onaydan sonra çağrılır). */
export async function deleteAllPersonalData(): Promise<void> {
  const run = async () => {
    await db.transaction('rw', PERSONAL_TABLES.map((t) => db.table(t)), async () => {
      for (const t of PERSONAL_TABLES) await db.table(t).clear()
    })
    broadcast({ type: 'cleared' })
  }
  if (typeof navigator !== 'undefined' && 'locks' in navigator) await navigator.locks.request('ufuk-data', { mode: 'exclusive' }, run)
  else await run()
}

export async function markBackupDone() {
  await setMeta('last-backup', nowIso())
}
