import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { LIMITS, saveProfile } from '../../data/actions'
import { useProfile } from '../../data/hooks'
import { PhotoError, processProfilePhoto, storeProfilePhoto } from '../../data/photo'
import { db } from '../../data/db'
import { useBusy } from '../../lib/busy'
import { Avatar } from '../../components/Avatar'
import { PageHeader, btn } from '../../components/PageHeader'
import { CameraIcon, TrashIcon } from '../../components/icons'
import { useToast } from '../../components/Toast'

export function EditProfilePage() {
  const profile = useProfile()
  const navigate = useNavigate()
  const toast = useToast()
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  /** undefined: değişmedi · null: kaldırıldı · string: yeni medya kimliği */
  const [avatar, setAvatar] = useState<string | null | undefined>(undefined)
  const [busy, setBusyState] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  useBusy('profil-formu', true)

  useEffect(() => {
    if (loaded || profile === undefined) return
    setName(profile?.name ?? '')
    setBio(profile?.bio ?? '')
    setLoaded(true)
  }, [profile, loaded])

  // Kaydedilmeden bırakılan yeni fotoğrafı temizle
  const pending = useRef<string | null>(null)
  useEffect(
    () => () => {
      if (pending.current) void db.media.delete(pending.current)
    },
    [],
  )

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setBusyState(true)
    try {
      const processed = await processProfilePhoto(file)
      const id = await storeProfilePhoto(processed)
      if (pending.current) void db.media.delete(pending.current)
      pending.current = id
      setAvatar(id)
    } catch (e) {
      toast.show(e instanceof PhotoError ? e.message : 'Fotoğraf işlenemedi.')
    } finally {
      setBusyState(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const shownMedia = avatar === undefined ? profile?.avatarMediaId : (avatar ?? undefined)

  return (
    <div className="pb-10">
      <PageHeader title="Profili düzenle" description="Bilgilerin ve fotoğrafın yalnızca bu cihazda saklanır; hiçbir sunucuya gönderilmez." fallback="/profil" />
      <form
        className="mx-[22px] mt-6 space-y-5 md:mx-0 md:max-w-[520px]"
        onSubmit={async (e) => {
          e.preventDefault()
          await saveProfile({ name, bio, interests: profile?.interests ?? [], avatarMediaId: avatar })
          pending.current = null
          toast.show('Profil kaydedildi')
          navigate('/profil', { replace: true })
        }}
      >
        <div className="flex items-center gap-4">
          <Avatar name={name} mediaId={shownMedia} size={84} />
          <div className="flex flex-col gap-2">
            <label className={`${btn.secondary} h-11 cursor-pointer px-4 text-[14.5px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bronze`}>
              <CameraIcon size={18} /> {busy ? 'İşleniyor…' : 'Fotoğraf seç'}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="ufuk-sr-only"
                disabled={busy}
                onChange={(e) => void onFile(e.target.files?.[0])}
              />
            </label>
            {shownMedia && (
              <button type="button" onClick={() => setAvatar(null)} className={`${btn.ghost} justify-start px-2`}>
                <TrashIcon size={17} /> Fotoğrafı kaldır
              </button>
            )}
          </div>
        </div>
        <p className="text-[12.5px] leading-relaxed text-ink-muted">
          JPEG, PNG veya WebP · en fazla 15 MB. Fotoğraf 512×512 boyutuna küçültülür; konum (GPS) ve diğer EXIF bilgileri silinir.
        </p>

        <div>
          <label htmlFor="ad" className="text-[14px] font-medium text-ink-soft">
            Adın
          </label>
          <input
            id="ad"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.profileName}
            autoComplete="given-name"
            className="mt-2 h-12 w-full rounded-[14px] border border-line bg-surface px-4 text-[16px] text-ink focus:border-line-strong focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="bio" className="text-[14px] font-medium text-ink-soft">
            Kısa tanıtım <span className="text-ink-muted">(isteğe bağlı)</span>
          </label>
          <textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={LIMITS.profileBio}
            rows={3}
            className="mt-2 w-full resize-none rounded-[14px] border border-line bg-surface px-4 py-3 text-[16px] text-ink focus:border-line-strong focus:outline-none"
          />
          <p className="text-right text-[12px] text-ink-muted">
            {bio.length} / {LIMITS.profileBio}
          </p>
        </div>
        <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>
          Kaydet
        </button>
      </form>
    </div>
  )
}
