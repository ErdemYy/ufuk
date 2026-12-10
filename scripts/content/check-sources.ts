/**
 * Kaynak bağlantılarının çevrimiçi denetimi (ağ gerektirir; CI'daki deterministik
 * doğrulamadan ayrıdır).
 *
 *   node scripts/content/check-sources.ts
 *
 * - doi.org bağlantıları: Crossref meta verisi alınır; makale başlığının
 *   kayıttaki başlıkla örtüştüğü ve verifyTerms terimlerini içerdiği denetlenir.
 * - Diğer bağlantılar: sayfa indirilir; HTTP durumu ve verifyTerms terimlerinin
 *   sayfa metninde geçip geçmediği denetlenir.
 *
 * Sonuç content/source-check.json dosyasına yazılır.
 * Önemli: Bu denetim, kaynağın var olduğunu ve konuyla eşleştiğini gösterir;
 * makaledeki her iddianın kaynak tarafından desteklendiğini KANITLAMAZ.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { sourceSchema } from '../../src/content/schema.ts'
import { z } from 'zod'

const UA = 'UfukContentCheck/1.0 (+https://github.com/ErdemYy/ufuk; source verification)'
const sources = z.array(sourceSchema).parse(JSON.parse(readFileSync('content/sources.json', 'utf8')))
const previous: Record<string, { status: string }> = (() => {
  try {
    return JSON.parse(readFileSync('content/source-check.json', 'utf8')).results ?? {}
  } catch {
    return {}
  }
})()
const only = process.argv.includes('--new') ? new Set(sources.filter((s) => !previous[s.id]?.status.startsWith('verified')).map((s) => s.id)) : null

type Result = { status: 'verified' | 'verified-manual' | 'mismatch' | 'unreachable' | 'offline-only'; checkedAt: string; detail: string }
const results: Record<string, Result> = { ...(previous as Record<string, Result>) }
const today = new Date().toISOString().slice(0, 10)
const norm = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/[‐-―]/g, '-')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')

async function get(url: string, accept = 'text/html'): Promise<{ status: number; text: string }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, redirect: 'follow', signal: AbortSignal.timeout(30000) })
      const text = await res.text()
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`)
      return { status: res.status, text }
    } catch (e) {
      if (attempt === 2) return { status: 0, text: String(e) }
      await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)))
    }
  }
  return { status: 0, text: '' }
}

for (const s of sources) {
  if (only && !only.has(s.id)) continue
  // Tarayıcıda elle doğrulanmış ve otomatik istemcileri engelleyen siteler korunur
  if (results[s.id]?.status === 'verified-manual' && !process.argv.includes('--force')) continue
  if (!s.url) {
    results[s.id] = { status: 'offline-only', checkedAt: today, detail: `${s.kind}: çevrimiçi adres yok (kitap / antik metin / basılı kaynak)` }
    continue
  }
  const terms = s.verifyTerms ?? [s.title]
  let result: Result
  const doi = s.url.match(/^https:\/\/doi\.org\/(.+)$/)?.[1]
  if (doi) {
    const r = await get(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, 'application/json')
    if (r.status !== 200) result = { status: 'unreachable', checkedAt: today, detail: `Crossref HTTP ${r.status}` }
    else {
      const msg = JSON.parse(r.text).message as { title?: string[]; 'container-title'?: string[]; issued?: { 'date-parts'?: number[][] } }
      const title = (msg.title ?? []).join(' ')
      const ok = terms.every((t) => norm(title).includes(norm(t)))
      const year = msg.issued?.['date-parts']?.[0]?.[0]
      result = {
        status: ok ? 'verified' : 'mismatch',
        checkedAt: today,
        detail: `Crossref: "${title}" — ${(msg['container-title'] ?? []).join(', ')} ${year ?? ''}`.trim(),
      }
    }
  } else {
    const r = await get(s.url)
    if (r.status < 200 || r.status >= 400) result = { status: 'unreachable', checkedAt: today, detail: `HTTP ${r.status}` }
    else {
      const body = norm(r.text.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' '))
      const missing = terms.filter((t) => !body.includes(norm(t)))
      result = missing.length
        ? { status: 'mismatch', checkedAt: today, detail: `HTTP ${r.status}; bulunamayan terimler: ${missing.join(', ')}` }
        : { status: 'verified', checkedAt: today, detail: `HTTP ${r.status}; terimler bulundu: ${terms.join(', ')}` }
    }
  }
  results[s.id] = result
  console.log(`${result.status === 'verified' ? '✓' : result.status === 'offline-only' ? '·' : '✗'} ${s.id} — ${result.detail.slice(0, 140)}`)
  await new Promise((r) => setTimeout(r, 700))
}

const summary = Object.values(results).reduce<Record<string, number>>((acc, r) => ((acc[r.status] = (acc[r.status] ?? 0) + 1), acc), {})
writeFileSync('content/source-check.json', JSON.stringify({ checkedAt: today, summary, results }, null, 2) + '\n')
console.log('\nÖzet:', summary)
