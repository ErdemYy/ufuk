/**
 * Ufuk içerik derleyicisi ve doğrulayıcısı.
 *
 *   node scripts/content/build.ts           → doğrula + src/generated/ üret
 *   node scripts/content/build.ts --check   → yalnızca doğrula (dosya yazmaz)
 *
 * Deterministiktir ve ağ kullanmaz. Kaynak bağlantılarının çevrimiçi denetimi
 * ayrı bir komuttur: scripts/content/check-sources.ts
 *
 * Not: Otomatik doğrulama içeriğin bilimsel/tarihsel doğruluğunu tek başına
 * garanti edemez; yalnızca yapısal ve ilişkisel tutarlılığı denetler.
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync, statSync } from 'node:fs'
import path from 'node:path'
import {
  articleInputSchema,
  arrangeOptions,
  articleWordCount,
  categorySchema,
  creditSchema,
  imageSchema,
  normalizeTr,
  readingMinutesFor,
  sourceSchema,
  CATEGORY_IDS,
  type ArticleInput,
  type CategoryInput,
} from '../../src/content/schema.ts'
import { z } from 'zod'

const ROOT = process.cwd()
const CONTENT = path.join(ROOT, 'content')
const OUT = path.join(ROOT, 'src', 'generated')
const IMAGES_DIR = path.join(ROOT, 'src', 'assets', 'images')
const checkOnly = process.argv.includes('--check')

const errors: string[] = []
const warnings: string[] = []
const err = (where: string, msg: string) => errors.push(`✗ ${where}: ${msg}`)

function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (e) {
    err(path.relative(ROOT, file), `JSON okunamadı — ${(e as Error).message}`)
    return undefined
  }
}

function parseList<T>(file: string, schema: z.ZodType<T>): T[] {
  const raw = readJson(file)
  const parsed = z.array(schema).safeParse(raw)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) err(path.relative(ROOT, file), `${issue.path.join('.')} — ${issue.message}`)
    return []
  }
  return parsed.data
}

function uniqueBy<T>(list: T[], key: (t: T) => string, label: string, where: string) {
  const seen = new Set<string>()
  for (const item of list) {
    const k = key(item)
    if (seen.has(k)) err(where, `tekrarlanan ${label}: ${k}`)
    seen.add(k)
  }
}

// ---------- Kayıtlar ----------
const categories = parseList(path.join(CONTENT, 'categories.json'), categorySchema)
const images = parseList(path.join(CONTENT, 'images.json'), imageSchema)
const credits = parseList(path.join(CONTENT, 'credits.json'), creditSchema)
const sources = parseList(path.join(CONTENT, 'sources.json'), sourceSchema)

uniqueBy(categories, (c) => c.id, 'kategori', 'categories.json')
uniqueBy(images, (i) => i.id, 'görsel', 'images.json')
uniqueBy(credits, (c) => c.id, 'künye', 'credits.json')
uniqueBy(sources, (s) => s.id, 'kaynak', 'sources.json')
uniqueBy(sources.filter((s) => s.url), (s) => s.url!, 'kaynak URL', 'sources.json')

for (const cid of CATEGORY_IDS) if (!categories.some((c) => c.id === cid)) err('categories.json', `eksik kategori: ${cid}`)
const homeOrders = categories.flatMap((c) => (c.homeOrder ? [c.homeOrder] : [])).sort()
if (homeOrders.join() !== '1,2,3,4') err('categories.json', 'ana sayfada tam olarak 4 kategori (homeOrder 1–4) olmalı')

const imageIds = new Set(images.map((i) => i.id))
const creditIds = new Set(credits.map((c) => c.id))
const sourceIds = new Set(sources.map((s) => s.id))
const imageFiles = existsSync(IMAGES_DIR) ? readdirSync(IMAGES_DIR) : []

for (const img of images) {
  if (!creditIds.has(img.creditId)) err(`images.json#${img.id}`, `bilinmeyen künye: ${img.creditId}`)
  const widths = imageFiles.filter((f) => new RegExp(`^${img.base}-\\d+\\.webp$`).test(f))
  if (widths.length === 0) err(`images.json#${img.id}`, `src/assets/images/${img.base}-<genişlik>.webp bulunamadı (kırık yerel görsel)`)
}
for (const c of categories) if (!imageIds.has(c.coverImage)) err(`categories.json#${c.id}`, `bilinmeyen kapak görseli: ${c.coverImage}`)

// ---------- Makaleler ----------
type Loaded = { file: string; a: ArticleInput }
const loaded: Loaded[] = []
const articleRoot = path.join(CONTENT, 'articles')
for (const dir of readdirSync(articleRoot, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue
  for (const f of readdirSync(path.join(articleRoot, dir.name))) {
    if (!f.endsWith('.json')) continue
    const file = path.join(articleRoot, dir.name, f)
    const rel = path.relative(ROOT, file).replaceAll('\\', '/')
    const parsed = articleInputSchema.safeParse(readJson(file))
    if (!parsed.success) {
      for (const issue of parsed.error.issues) err(rel, `${issue.path.join('.')} — ${issue.message}`)
      continue
    }
    const a = parsed.data
    if (a.categoryId !== dir.name) err(rel, `klasör (${dir.name}) ile categoryId (${a.categoryId}) uyuşmuyor`)
    if (f !== `${a.slug}.json`) err(rel, `dosya adı slug ile aynı olmalı (${a.slug}.json)`)
    loaded.push({ file: rel, a })
  }
}
loaded.sort((x, y) => x.a.id.localeCompare(y.a.id))

uniqueBy(loaded, (l) => l.a.id, 'makale kimliği', 'articles')
uniqueBy(loaded, (l) => l.a.slug, 'slug', 'articles')
uniqueBy(loaded, (l) => normalizeTr(l.a.title), 'başlık', 'articles')

const articleIds = new Set(loaded.map((l) => l.a.id))
const questionIds = new Set<string>()
const questionTexts = new Map<string, string>()
const letterCount: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 }
const usedSources = new Set<string>()

for (const { file, a } of loaded) {
  if (!imageIds.has(a.cover)) err(file, `bilinmeyen kapak görseli: ${a.cover}`)
  if (a.lastReviewedAt < a.publishedAt) err(file, 'lastReviewedAt, publishedAt tarihinden önce olamaz')
  for (const s of a.sources) {
    if (!sourceIds.has(s.sourceId)) err(file, `bilinmeyen kaynak: ${s.sourceId}`)
    usedSources.add(s.sourceId)
  }
  uniqueBy(a.sources, (s) => s.sourceId, 'kaynak referansı', file)
  for (const r of a.relatedArticleIds) {
    if (r === a.id) err(file, 'makale kendisiyle ilişkilendirilemez')
    else if (!articleIds.has(r)) err(file, `ilişkili makale bulunamadı: ${r}`)
  }
  uniqueBy(a.glossary, (g) => normalizeTr(g.term), 'sözlük terimi', file)
  const paragraphs = a.sections.flatMap((s) => s.paragraphs)
  if (new Set(paragraphs).size !== paragraphs.length) err(file, 'tekrarlanan paragraf')
  for (const q of a.questions) {
    if (questionIds.has(q.id)) err(file, `tekrarlanan soru kimliği: ${q.id}`)
    questionIds.add(q.id)
    const norm = normalizeTr(q.question)
    const prev = questionTexts.get(norm)
    if (prev) err(file, `aynı soru metni başka bir yerde de var (${prev})`)
    questionTexts.set(norm, file)
    if (new Set(q.options.map(normalizeTr)).size !== 4) err(file, `${q.id}: seçenekler birbirinden farklı olmalı`)
    letterCount[arrangeOptions(q).correctOptionId]!++
  }
}

const totalQuestions = Object.values(letterCount).reduce((x, y) => x + y, 0)
for (const [letter, n] of Object.entries(letterCount)) {
  if (totalQuestions >= 20 && n / totalQuestions > 0.35) err('quiz', `doğru cevapların %${Math.round((n / totalQuestions) * 100)}'i ${letter} şıkkında (dengesiz)`)
}
for (const s of sources) if (!usedSources.has(s.id)) warnings.push(`• kullanılmayan kaynak: ${s.id}`)

// ---------- Rapor ----------
const perCategory = Object.fromEntries(CATEGORY_IDS.map((c) => [c, loaded.filter((l) => l.a.categoryId === c).length]))
const counts = Object.values(perCategory)
const minC = Math.min(...counts)
const maxC = Math.max(...counts)
if (loaded.length >= 24 && maxC > minC * 2 + 2) warnings.push(`• kategori dağılımı dengesiz (en az ${minC}, en çok ${maxC})`)

console.log(`Ufuk içerik denetimi`)
console.log(`  makale: ${loaded.length} · soru: ${totalQuestions} · kaynak: ${sources.length} · görsel: ${images.length}`)
console.log(`  kategori dağılımı: ${CATEGORY_IDS.map((c) => `${c} ${perCategory[c]}`).join(' · ')}`)
console.log(`  doğru şık dağılımı: ${Object.entries(letterCount).map(([k, v]) => `${k} ${v}`).join(' · ')}`)
for (const w of warnings) console.log(w)
if (errors.length) {
  for (const e of errors) console.error(e)
  console.error(`\n${errors.length} hata. İçerik derlenmedi.`)
  process.exit(1)
}
console.log('  ✓ şema, kimlikler, ilişkiler ve yerel görseller geçerli')
if (checkOnly) process.exit(0)

// ---------- Üretim ----------
const catById = new Map<string, CategoryInput>(categories.map((c) => [c.id, c]))
const catalog = loaded.map(({ a }) => {
  const wordCount = articleWordCount(a)
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    subtitle: a.subtitle,
    summary: a.summary,
    categoryId: a.categoryId,
    tags: a.tags,
    difficulty: a.difficulty,
    cover: a.cover,
    ...(a.coverAlt ? { coverAlt: a.coverAlt } : {}),
    readingMinutes: readingMinutesFor(wordCount),
    wordCount,
    publishedAt: a.publishedAt,
    lastReviewedAt: a.lastReviewedAt,
    contentVersion: a.contentVersion,
    featured: a.featured ?? 0,
    editorialStatus: a.editorialStatus,
    relatedArticleIds: a.relatedArticleIds,
    quizId: `q-${a.id}`,
    questionCount: a.questions.length,
    search: {
      title: normalizeTr(a.title),
      text: normalizeTr(
        [a.subtitle, a.summary, a.tags.join(' '), catById.get(a.categoryId)!.name, a.glossary.map((g) => g.term).join(' ')].join(' '),
      ),
    },
  }
})

const sourceMap = new Map(sources.map((s) => [s.id, s]))
const questionBank = loaded.flatMap(({ a }) =>
  a.questions.map((q) => ({
    id: q.id,
    articleId: a.id,
    categoryId: a.categoryId,
    question: q.question,
    ...arrangeOptions(q),
    explanation: q.explanation,
    difficulty: q.difficulty,
    sourceIds: a.sources.map((s) => s.sourceId),
  })),
)

const contentHash = createHash('sha256')
  .update(JSON.stringify({ catalog, questionBank, categories, images, credits, sources }))
  .digest('hex')
  .slice(0, 16)

const manifest = {
  contentHash,
  articleCount: loaded.length,
  questionCount: totalQuestions,
  sourceCount: sources.length,
  perCategory,
  /** Çevrimdışı hazırlık tahmini için yerel görsel dosyalarının gerçek toplam boyutu */
  imageBytes: imageFiles.filter((f) => f.endsWith('.webp')).reduce((n, f) => n + statSync(path.join(IMAGES_DIR, f)).size, 0),
  imageFiles: imageFiles.filter((f) => f.endsWith('.webp')).length,
  editorialStatus: Object.fromEntries(
    ['ai-draft', 'ai-draft-sources-checked', 'human-reviewed'].map((s) => [s, loaded.filter((l) => l.a.editorialStatus === s).length]),
  ),
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(path.join(OUT, 'articles'), { recursive: true })
const write = (rel: string, data: unknown) => writeFileSync(path.join(OUT, rel), JSON.stringify(data))
write('catalog.json', catalog)
write('quiz-bank.json', questionBank)
write('registry.json', { categories, images, credits })
write('content-manifest.json', manifest)
for (const { a } of loaded) {
  const { questions: _q, ...rest } = a
  void _q
  write(`articles/${a.id}.json`, {
    ...rest,
    sources: a.sources.map((s) => ({ ...sourceMap.get(s.sourceId)!, supports: s.supports })),
  })
}
console.log(`  ✓ src/generated/ üretildi (içerik özeti ${contentHash})`)
