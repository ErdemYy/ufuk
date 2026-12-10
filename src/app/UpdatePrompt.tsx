import { useSyncExternalStore } from 'react'
import { isBusy, onBusyChange } from '../lib/busy'
import { applyUpdate, usePwa } from './pwa'

/**
 * Yeni sürüm bildirimi. Kullanıcı yarım kalmaması gereken bir iş
 * yaparken (quiz, not, profil formu, geri yükleme) güncelleme düğmesi
 * gösterilmez; iş bitince görünür. Verilere dokunulmaz.
 */
export function UpdatePrompt() {
  const { needRefresh } = usePwa()
  const busy = useSyncExternalStore(onBusyChange, isBusy, isBusy)
  if (!needRefresh) return null
  return (
    <div
      role="status"
      className="fixed inset-x-0 z-40 flex justify-center px-4"
      style={{ bottom: 'calc(var(--ufuk-nav-height) + var(--ufuk-safe-bottom) + 14px)' }}
    >
      <div className="flex min-h-12 items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-5 text-[14px] text-canvas shadow-photo">
        <span>{busy ? 'Yeni sürüm hazır; işin bitince güncelleyebilirsin.' : 'Ufuk’un yeni sürümü hazır.'}</span>
        {!busy && (
          <button type="button" onClick={() => void applyUpdate()} className="ufuk-pressable h-10 rounded-full bg-cream px-4 font-medium text-ink">
            Güncelle
          </button>
        )}
      </div>
    </div>
  )
}
