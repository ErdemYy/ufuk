import { categories } from '../../content/catalog'
import type { CategoryId } from '../../content/types'
import { savePreferences, setInterests } from '../../data/actions'
import { usePreferences, useProfile } from '../../data/hooks'
import { PageHeader } from '../../components/PageHeader'
import { InterestPicker } from '../onboarding/InterestPicker'

export function InterestsPage() {
  const profile = useProfile()
  const prefs = usePreferences()
  const selected = profile?.interests ?? []
  const toggle = (id: CategoryId) => void setInterests(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  return (
    <div className="pb-10">
      <PageHeader
        title="İlgi Alanlarım"
        description="Seçtiğin alanlar yalnızca öneri sıralamasında kullanılır ve bu cihazda kalır."
        fallback="/profil"
      />
      <div className="mx-[22px] mt-6 md:mx-0">
        <InterestPicker categories={categories} selected={selected} onToggle={toggle} />
        <label className="mt-8 flex min-h-[56px] items-center justify-between gap-4 rounded-[16px] border border-line-soft bg-surface px-4">
          <span>
            <span className="block text-[15.5px] font-medium text-ink">Kişiselleştirilmiş öneriler</span>
            <span className="block text-[13px] text-ink-soft">Kapalıyken öneri gösterilmez.</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={prefs.personalize}
            onChange={(e) => void savePreferences({ personalize: e.target.checked })}
            className="h-6 w-11 shrink-0 cursor-pointer accent-[#a77b51]"
          />
        </label>
      </div>
    </div>
  )
}
