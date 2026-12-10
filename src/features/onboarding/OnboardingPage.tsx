import { useState } from 'react'
import { useNavigate } from 'react-router'
import { categories } from '../../content/catalog'
import type { CategoryId } from '../../content/types'
import { LIMITS, saveProfile } from '../../data/actions'
import { db, setMeta } from '../../data/db'
import { PhotoError, processProfilePhoto, storeProfilePhoto } from '../../data/photo'
import { useBusy } from '../../lib/busy'
import { Avatar } from '../../components/Avatar'
import { btn } from '../../components/PageHeader'
import { useToast } from '../../components/Toast'
import { BrandSymbol, Wordmark } from '../../components/Wordmark'
import { CameraIcon } from '../../components/icons'
import { InterestPicker } from './InterestPicker'

export const ONBOARDING_KEY = 'onboarding'

/** İsteğe bağlı karşılama: ad, fotoğraf, ilgi alanları. Her adım atlanabilir. */
export function OnboardingPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [step, setStep] = useState<0 | 1>(0)
  const [name, setName] = useState('')
  const [mediaId, setMediaId] = useState<string | undefined>()
  const [interests, setInterests] = useState<CategoryId[]>([])
  const [busy, setBusy] = useState(false)
  useBusy('profil-formu', true)

  const finish = async (save: boolean) => {
    if (!save && mediaId) await db.media.delete(mediaId)
    if (save && (name.trim() || mediaId || interests.length)) await saveProfile({ name, bio: '', interests, avatarMediaId: mediaId ?? null })
    await setMeta(ONBOARDING_KEY, save ? 'done' : 'skipped')
    navigate('/', { replace: true })
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col px-[24px]" style={{ paddingTop: 'calc(var(--ufuk-safe-top) + 28px)', paddingBottom: 'calc(var(--ufuk-safe-bottom) + 28px)' }}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <BrandSymbol className="h-[22px] w-auto" />
          <Wordmark as="span" className="text-[30px]" />
        </span>
        <button type="button" onClick={() => void finish(false)} className={btn.ghost}>
          Atla
        </button>
      </div>

      {step === 0 ? (
        <div className="mt-10 flex-1">
          <h1 className="text-[30px] leading-[1.15] font-[600] tracking-[-0.015em]">Hoş geldin.</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
            Ufuk’ta hesap yok. İstersen sana nasıl hitap edeceğimizi yaz; bu bilgi yalnızca bu cihazda kalır.
          </p>
          <div className="mt-8 flex items-center gap-4">
            <Avatar name={name} mediaId={mediaId} size={76} />
            <label className={`${btn.secondary} h-11 cursor-pointer px-4 text-[14.5px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bronze`}>
              <CameraIcon size={18} /> {busy ? 'İşleniyor…' : 'Fotoğraf ekle'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="ufuk-sr-only"
                disabled={busy}
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  setBusy(true)
                  try {
                    setMediaId(await storeProfilePhoto(await processProfilePhoto(f)))
                  } catch (err) {
                    toast.show(err instanceof PhotoError ? err.message : 'Fotoğraf işlenemedi.')
                  } finally {
                    setBusy(false)
                  }
                }}
              />
            </label>
          </div>
          <label htmlFor="karsilama-ad" className="mt-6 block text-[14px] font-medium text-ink-soft">
            Adın <span className="text-ink-muted">(isteğe bağlı)</span>
          </label>
          <input
            id="karsilama-ad"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.profileName}
            autoComplete="given-name"
            className="mt-2 h-12 w-full rounded-[14px] border border-line bg-surface px-4 text-[16px] text-ink focus:border-line-strong focus:outline-none"
          />
        </div>
      ) : (
        <div className="mt-10 flex-1">
          <h1 className="text-[28px] leading-[1.15] font-[600] tracking-[-0.015em]">Neleri merak ediyorsun?</h1>
          <p className="mt-3 mb-6 text-[16px] leading-relaxed text-ink-soft">Seçimlerin yalnızca önerileri sıralamak için kullanılır. Daha sonra değiştirebilirsin.</p>
          <InterestPicker
            categories={categories}
            selected={interests}
            onToggle={(id) => setInterests((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))}
          />
        </div>
      )}

      <div className="mt-8 flex gap-2">
        {step === 1 && (
          <button type="button" onClick={() => setStep(0)} className={`${btn.secondary} flex-1`}>
            Geri
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => (step === 0 ? setStep(1) : void finish(true))} className={`${btn.primary} flex-1`}>
          {step === 0 ? 'Devam' : 'Başla'}
        </button>
      </div>
    </div>
  )
}
