import { useState } from 'react'
import { allImageUrls, contentManifest } from '../../content/catalog'
import { formatBytes } from '../../lib/format'
import { usePwa } from '../../app/pwa'
import { btn } from '../../components/PageHeader'

const CACHE = 'ufuk-images-v1'

/**
 * Tüm görselleri çevrimdışı kullanım için önbelleğe alır. Metinler, quiz
 * motoru ve uygulama kabuğu service worker kurulumunda zaten önbelleğe
 * alınır. İlerleme yalnızca gerçekten önbelleğe yazılan dosyaları sayar.
 */
export function OfflinePrep() {
  const { swActive } = usePwa()
  const [progress, setProgress] = useState<{ done: number; total: number; failed: number; bytes: number } | null>(null)
  const [running, setRunning] = useState(false)
  const supported = typeof caches !== 'undefined'

  const run = async () => {
    setRunning(true)
    const urls = allImageUrls()
    const cache = await caches.open(CACHE)
    let done = 0
    let failed = 0
    let bytes = 0
    setProgress({ done, total: urls.length, failed, bytes })
    for (const url of urls) {
      try {
        const hit = await cache.match(url)
        if (hit) {
          done++
        } else {
          const res = await fetch(url, { cache: 'no-cache' })
          if (!res.ok) throw new Error(String(res.status))
          const blob = await res.clone().blob()
          await cache.put(url, res)
          if (await cache.match(url)) {
            done++
            bytes += blob.size
          } else failed++
        }
      } catch {
        failed++
      }
      setProgress({ done, total: urls.length, failed, bytes })
    }
    setRunning(false)
  }

  return (
    <section aria-labelledby="cevrimdisi" className="mx-[17px] mt-8 md:mx-0">
      <h2 id="cevrimdisi" className="text-[18px] font-[600]">
        Çevrimdışı kullanım
      </h2>
      <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">
        {swActive
          ? 'Uygulama, tüm makale metinleri ve testler çevrimdışı kullanıma hazır. Görseller ilk açıldıklarında saklanır.'
          : 'Çevrimdışı destek, uygulama ilk kez tam yüklendiğinde etkinleşir.'}
      </p>
      {supported && swActive && (
        <>
          <button type="button" onClick={() => void run()} disabled={running} className={`${btn.secondary} mt-3`}>
            {running ? 'Hazırlanıyor…' : `Tüm görselleri indir (yaklaşık ${formatBytes(contentManifest.imageBytes)})`}
          </button>
          {progress && (
            <div className="mt-3" aria-live="polite">
              <div
                role="progressbar"
                aria-label="Çevrimdışı hazırlık"
                aria-valuemin={0}
                aria-valuemax={progress.total}
                aria-valuenow={progress.done}
                className="h-[7px] overflow-hidden rounded-full bg-track"
              >
                <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${(progress.done / Math.max(1, progress.total)) * 100}%` }} />
              </div>
              <p className="mt-1 text-[13px] text-ink-muted">
                {progress.done} / {progress.total} görsel önbellekte
                {progress.bytes > 0 ? ` · bu oturumda ${formatBytes(progress.bytes)} indirildi` : ''}
                {progress.failed > 0 ? ` · ${progress.failed} görsel indirilemedi` : ''}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  )
}
