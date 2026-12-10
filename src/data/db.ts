/**
 * Ufuk yerel veri tabanı (IndexedDB / Dexie).
 *
 * İlkeler (bkz. docs/DATA_MODEL.md):
 * - Statik içerik (makaleler, sorular) burada tutulmaz; kişisel kayıtlar makale
 *   kimliklerine referans verir.
 * - Notlar ve okuma geçmişi, makale silinse bile kaybolmasın diye başlık
 *   anlık görüntüsünü (articleTitle) de saklar.
 * - Şema sürümlüdür; her yeni sürüm Dexie `version(n).upgrade()` ile eklenir.
 * - Hata durumunda veri tabanı otomatik olarak SİLİNMEZ.
 */
import Dexie, { type EntityTable } from 'dexie'
import type { CategoryId, OptionId } from '../content/types'

export const DB_NAME = 'ufuk'
export const SCHEMA_VERSION = 1

export type FontScale = 'kucuk' | 'normal' | 'buyuk'
export type LineSpacing = 'normal' | 'genis'

export interface Profile {
  key: 'me'
  name: string
  bio: string
  avatarMediaId?: string
  interests: CategoryId[]
  createdAt: string
  updatedAt: string
}

export interface Preferences {
  key: 'prefs'
  fontScale: FontScale
  lineSpacing: LineSpacing
  personalize: boolean
  /** 0 = kapalı; aksi hâlde gün sayısı */
  backupReminderDays: 0 | 7 | 14 | 30
}

export interface Bookmark {
  articleId: string
  articleTitle: string
  addedAt: string
}

export interface Collection {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface CollectionArticle {
  collectionId: string
  articleId: string
  articleTitle: string
  addedAt: string
}

export interface QueueItem {
  articleId: string
  articleTitle: string
  addedAt: string
}

export type ReadingStatus = 'reading' | 'completed'

export interface ReadingProgress {
  articleId: string
  articleTitle: string
  status: ReadingStatus
  /** 0–1 arası en son okunan konum */
  position: number
  /** 0–1 arası ulaşılan en ileri konum */
  maxPosition: number
  /** Sekme görünür ve kullanıcı etkinken geçen yaklaşık süre (ms) */
  activeMs: number
  startedAt: string
  updatedAt: string
  completedAt?: string
  /** Kullanıcı "okundu" olarak işaretlediyse */
  markedManually?: boolean
}

export interface Note {
  id: string
  articleId: string
  articleTitle: string
  text: string
  createdAt: string
  updatedAt: string
}

export type QuizMode = 'makale' | 'kategori' | 'gunluk' | 'karisik' | 'tekrar'

export interface QuizAttempt {
  id: string
  mode: QuizMode
  /** Mod anahtarı: makale kimliği, kategori kimliği, tarih vb. */
  scope: string
  title: string
  questionIds: string[]
  /** Seçeneklerin gösterim sırası (soru kimliği → seçenek kimlikleri) */
  optionOrder: Record<string, OptionId[]>
  status: 'in-progress' | 'completed' | 'abandoned'
  currentIndex: number
  startedAt: string
  updatedAt: string
  finishedAt?: string
  correctCount?: number
}

export interface QuizAnswer {
  attemptId: string
  questionId: string
  articleId: string
  categoryId: CategoryId
  selectedOptionId: OptionId
  correct: boolean
  answeredAt: string
}

export interface MediaRecord {
  id: string
  blob: Blob
  type: 'image/webp' | 'image/jpeg' | 'image/png'
  size: number
  width: number
  height: number
  createdAt: string
}

export interface MetaRecord {
  key: string
  value: unknown
}

export class UfukDB extends Dexie {
  profile!: EntityTable<Profile, 'key'>
  preferences!: EntityTable<Preferences, 'key'>
  bookmarks!: EntityTable<Bookmark, 'articleId'>
  collections!: EntityTable<Collection, 'id'>
  collectionArticles!: Dexie.Table<CollectionArticle, [string, string]>
  readingQueue!: EntityTable<QueueItem, 'articleId'>
  readingProgress!: EntityTable<ReadingProgress, 'articleId'>
  notes!: EntityTable<Note, 'id'>
  quizAttempts!: EntityTable<QuizAttempt, 'id'>
  quizAnswers!: Dexie.Table<QuizAnswer, [string, string]>
  media!: EntityTable<MediaRecord, 'id'>
  meta!: EntityTable<MetaRecord, 'key'>

  constructor(name = DB_NAME) {
    super(name)
    this.version(SCHEMA_VERSION).stores({
      profile: '&key',
      preferences: '&key',
      bookmarks: '&articleId, addedAt',
      collections: '&id, updatedAt',
      collectionArticles: '&[collectionId+articleId], collectionId, articleId, addedAt',
      readingQueue: '&articleId, addedAt',
      readingProgress: '&articleId, status, updatedAt',
      notes: '&id, articleId, updatedAt',
      quizAttempts: '&id, status, mode, startedAt',
      quizAnswers: '&[attemptId+questionId], attemptId, questionId, answeredAt',
      media: '&id',
      meta: '&key',
    })
    // Gelecek sürümler: this.version(2).stores({...}).upgrade(tx => ...) — mevcut kayıtlar korunarak dönüştürülür.
  }
}

export const PERSONAL_TABLES = [
  'profile',
  'preferences',
  'bookmarks',
  'collections',
  'collectionArticles',
  'readingQueue',
  'readingProgress',
  'notes',
  'quizAttempts',
  'quizAnswers',
  'media',
  'meta',
] as const
export type PersonalTable = (typeof PERSONAL_TABLES)[number]

export const db = new UfukDB()

export const DEFAULT_PREFERENCES: Preferences = {
  key: 'prefs',
  fontScale: 'normal',
  lineSpacing: 'normal',
  personalize: true,
  backupReminderDays: 30,
}

export const nowIso = () => new Date().toISOString()

export function newId(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10))
  return `${prefix}-${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`
}

/**
 * Sekmeler arası yazma koordinasyonu: olağan yazmalar paylaşımlı kilit, geri
 * yükleme ve toplu silme ise özel (exclusive) kilit alır. Web Locks API yoksa
 * yalnızca IndexedDB işlemlerinin atomikliğine güvenilir; bu durumda sekmeler
 * arası sıralama garantisi verilmez (bkz. docs/DATA_PROTECTION.md).
 */
export const locksSupported = typeof navigator !== 'undefined' && 'locks' in navigator

export async function withWriteLock<T>(fn: () => Promise<T>, mode: 'shared' | 'exclusive' = 'shared'): Promise<T> {
  if (!locksSupported) return fn()
  return navigator.locks.request('ufuk-data', { mode }, fn) as Promise<T>
}

const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ufuk-data') : null

export type DataEvent = { type: 'replaced' } | { type: 'cleared' } | { type: 'restoring' }
export function broadcast(e: DataEvent) {
  channel?.postMessage(e)
}
export function onDataEvent(fn: (e: DataEvent) => void): () => void {
  if (!channel) return () => {}
  const h = (m: MessageEvent<DataEvent>) => fn(m.data)
  channel.addEventListener('message', h)
  return () => channel.removeEventListener('message', h)
}

export async function getMeta<T>(key: string, fallback: T): Promise<T> {
  const r = await db.meta.get(key)
  return r ? (r.value as T) : fallback
}
export function setMeta(key: string, value: unknown) {
  return withWriteLock(() => db.meta.put({ key, value }))
}
