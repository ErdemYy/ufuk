import { savePreferences } from '../../data/actions'
import type { Preferences } from '../../data/db'
import { usePreferences } from '../../data/hooks'
import { PageHeader } from '../../components/PageHeader'
import { DownloadIcon, HeartIcon, InfoIcon } from '../../components/icons'
import { ReadingSettingsControls, Segmented } from '../articles/ArticleSheets'
import { Row } from '../profile/ProfilePage'

const REMINDER: { id: string; label: string }[] = [
  { id: '0', label: 'Kapalı' },
  { id: '7', label: '7 gün' },
  { id: '14', label: '14 gün' },
  { id: '30', label: '30 gün' },
]

export function SettingsPage() {
  const prefs = usePreferences()
  return (
    <div className="pb-12">
      <PageHeader title="Ayarlar" description="Tüm tercihler yalnızca bu cihazda saklanır." fallback="/profil" />

      <section aria-labelledby="okuma" className="mx-[22px] mt-6 md:mx-0 md:max-w-[560px]">
        <h2 id="okuma" className="mb-3 text-[19px] font-[600]">
          Okuma
        </h2>
        <ReadingSettingsControls
          prefs={prefs}
          sizes={[
            { id: 'kucuk', label: 'Küçük' },
            { id: 'normal', label: 'Normal' },
            { id: 'buyuk', label: 'Büyük' },
          ]}
          spacings={[
            { id: 'normal', label: 'Normal' },
            { id: 'genis', label: 'Geniş' },
          ]}
        />
      </section>

      <section aria-labelledby="kisisel" className="mx-[22px] mt-8 md:mx-0 md:max-w-[560px]">
        <h2 id="kisisel" className="mb-3 text-[19px] font-[600]">
          Kişiselleştirme
        </h2>
        <label className="flex min-h-[56px] items-center justify-between gap-4 rounded-[16px] border border-line-soft bg-surface px-4">
          <span>
            <span className="block text-[15.5px] font-medium text-ink">Kişiselleştirilmiş öneriler</span>
            <span className="block text-[13px] text-ink-soft">İlgi alanlarına ve okumalarına göre, cihazında hesaplanır.</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={prefs.personalize}
            onChange={(e) => void savePreferences({ personalize: e.target.checked })}
            className="h-6 w-11 shrink-0 cursor-pointer accent-[#a77b51]"
          />
        </label>
      </section>

      <section aria-labelledby="yedek-hatirlatma" className="mx-[22px] mt-8 md:mx-0 md:max-w-[560px]">
        <h2 id="yedek-hatirlatma" className="mb-1 text-[19px] font-[600]">
          Yedek hatırlatıcısı
        </h2>
        <p className="mb-3 text-[13.5px] text-ink-soft">Son yedeğin bu süreden eskiyse bildirimlerde hatırlatılır. Bildirim cihazına gönderilmez.</p>
        <Segmented
          legend="Hatırlatma sıklığı"
          value={String(prefs.backupReminderDays)}
          options={REMINDER}
          onChange={(v) => void savePreferences({ backupReminderDays: Number(v) as Preferences['backupReminderDays'] })}
        />
      </section>

      <nav aria-label="Diğer ayarlar" className="mx-[17px] mt-8 overflow-hidden rounded-[17px] border border-line-soft bg-surface shadow-card md:mx-0 md:max-w-[560px]">
        <ul className="divide-y divide-line-soft">
          <Row icon={<HeartIcon size={22} />} title="İlgi Alanlarım" to="/profil/ilgi-alanlari" />
          <Row icon={<DownloadIcon size={22} />} title="Veri yönetimi" hint="Yedek, geri yükleme, silme" to="/profil/veriler" />
          <Row icon={<InfoIcon size={22} />} title="Ufuk Hakkında" to="/hakkinda" />
        </ul>
      </nav>
    </div>
  )
}
