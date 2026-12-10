import { useEffect, useRef, useState, type RefObject } from 'react'
import { markCompleted, recordProgress, shouldAutoComplete } from '../../data/actions'
import type { ReadingProgress } from '../../data/db'
import type { CatalogEntry } from '../../content/types'

const IDLE_AFTER_MS = 60_000
const FLUSH_EVERY_MS = 5_000

/**
 * Okuma konumu ve etkin okuma süresi takibi.
 *
 * Ölçüm sınırları (kullanıcıya da gösterilir):
 * - Süre yalnızca sekme görünürken ve son 60 sn içinde kaydırma, dokunma veya
 *   tuş etkileşimi varken sayılır. Arka plandaki sekme süresi sayılmaz.
 * - Bu yaklaşık bir değerdir; kullanıcının metni gerçekten okuduğunu kanıtlamaz.
 */
export function useReadingTracker(entry: CatalogEntry | undefined, bodyRef: RefObject<HTMLElement | null>, progress: ReadingProgress | null | undefined) {
  const [position, setPosition] = useState(0)
  const pending = useRef({ ms: 0, pos: 0, max: 0, dirty: false })
  const lastInteraction = useRef(Date.now())
  const progressRef = useRef(progress)
  progressRef.current = progress

  useEffect(() => {
    if (!entry) return
    pending.current = { ms: 0, pos: 0, max: progressRef.current?.maxPosition ?? 0, dirty: false }

    const measure = () => {
      const el = bodyRef.current
      if (!el) return 0
      const rect = el.getBoundingClientRect()
      const top = rect.top + window.scrollY
      const viewedTo = window.scrollY + window.innerHeight * 0.85 - top
      return Math.min(1, Math.max(0, viewedTo / Math.max(1, rect.height)))
    }
    const onScroll = () => {
      lastInteraction.current = Date.now()
      const p = measure()
      setPosition(p)
      pending.current.pos = p
      pending.current.max = Math.max(pending.current.max, p)
      pending.current.dirty = true
    }
    const onInteract = () => {
      lastInteraction.current = Date.now()
    }

    const flush = () => {
      const { ms, pos, dirty } = pending.current
      if (!dirty && ms < 1000) return
      pending.current.ms = 0
      pending.current.dirty = false
      void recordProgress(entry, pos, ms).then(() => {
        const prev = progressRef.current
        const totalMs = (prev?.activeMs ?? 0) + ms
        const max = Math.max(prev?.maxPosition ?? 0, pending.current.max)
        if (prev?.status !== 'completed' && shouldAutoComplete(max, totalMs, entry.readingMinutes)) void markCompleted(entry, false)
      })
    }

    const tick = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastInteraction.current < IDLE_AFTER_MS) pending.current.ms += 1000
    }, 1000)
    const flusher = window.setInterval(flush, FLUSH_EVERY_MS)
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', onInteract, { passive: true })
    window.addEventListener('keydown', onInteract)
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', flush)
    return () => {
      flush()
      window.clearInterval(tick)
      window.clearInterval(flusher)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', onInteract)
      window.removeEventListener('keydown', onInteract)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', flush)
    }
  }, [entry, bodyRef])

  return position
}

/** Kaydedilmiş konuma kaydırır (kullanıcı “Kaldığın yerden devam et”e dokunduğunda) */
export function scrollToPosition(body: HTMLElement | null, position: number) {
  if (!body) return
  const rect = body.getBoundingClientRect()
  const top = rect.top + window.scrollY
  const y = top + position * rect.height - window.innerHeight * 0.85
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' })
}
