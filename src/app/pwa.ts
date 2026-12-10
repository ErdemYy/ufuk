/// <reference types="vite-plugin-pwa/client" />
/**
 * Service worker kaydı, güncelleme durumu ve kurulum istemi.
 * Hiçbir güncelleme kullanıcı onayı olmadan uygulanmaz.
 */
import { useSyncExternalStore } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface PwaState {
  needRefresh: boolean
  offlineReady: boolean
  swActive: boolean
  installEvent: BeforeInstallPromptEvent | null
  standalone: boolean
}

let state: PwaState = {
  needRefresh: false,
  offlineReady: false,
  swActive: false,
  installEvent: null,
  standalone: typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true),
}
const listeners = new Set<() => void>()
function set(patch: Partial<PwaState>) {
  state = { ...state, ...patch }
  for (const l of listeners) l()
}
export function usePwa(): PwaState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
    () => state,
  )
}

let updateSW: ((reload?: boolean) => Promise<void>) | null = null

export async function initPwa() {
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    set({ installEvent: e as BeforeInstallPromptEvent })
  })
  window.addEventListener('appinstalled', () => set({ installEvent: null, standalone: true }))
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const { registerSW } = await import('virtual:pwa-register')
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh: () => set({ needRefresh: true }),
    onOfflineReady: () => set({ offlineReady: true }),
    onRegisteredSW: (_url, reg) => {
      set({ swActive: Boolean(reg?.active) })
      // Uzun açık kalan oturumlarda saatte bir güncelleme kontrolü
      if (reg) window.setInterval(() => void reg.update().catch(() => undefined), 60 * 60 * 1000)
    },
  })
  void navigator.serviceWorker.ready.then(() => set({ swActive: true }))
}

/** Yeni sürümü etkinleştirir ve sayfayı yeniden yükler — yalnızca kullanıcı dokunduğunda çağrılır. */
export async function applyUpdate() {
  await updateSW?.(true)
}

export async function promptInstall() {
  const e = state.installEvent
  if (!e) return
  await e.prompt()
  await e.userChoice.catch(() => undefined)
  set({ installEvent: null })
}
