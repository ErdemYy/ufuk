import { useEffect } from 'react'

/**
 * Kullanıcı yarım kalmaması gereken bir iş yaparken (quiz, not düzenleme,
 * profil formu, geri yükleme) uygulama güncellemesi otomatik yeniden
 * yükleme yapmaz. Bu modül, bu “meşgul” durumlarını sayar.
 */
const reasons = new Map<string, number>()
const listeners = new Set<() => void>()

export function isBusy(): boolean {
  return reasons.size > 0
}
export function onBusyChange(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
function emit() {
  for (const fn of listeners) fn()
}
export function setBusy(reason: string, active: boolean) {
  const n = reasons.get(reason) ?? 0
  if (active) reasons.set(reason, n + 1)
  else if (n <= 1) reasons.delete(reason)
  else reasons.set(reason, n - 1)
  emit()
}

export function useBusy(reason: string, active: boolean) {
  useEffect(() => {
    if (!active) return
    setBusy(reason, true)
    return () => setBusy(reason, false)
  }, [reason, active])
}
