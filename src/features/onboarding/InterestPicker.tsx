import type { Category, CategoryId } from '../../content/types'
import { CategoryIcon, CheckIcon } from '../../components/icons'

export function InterestPicker({ categories, selected, onToggle }: { categories: Category[]; selected: CategoryId[]; onToggle: (id: CategoryId) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-[10px] md:grid-cols-3" aria-label="İlgi alanları">
      {categories.map((c) => {
        const on = selected.includes(c.id)
        return (
          <li key={c.id}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(c.id)}
              className={`ufuk-pressable relative flex h-[60px] w-full items-center gap-3 rounded-[15px] border px-4 text-left ${
                on ? 'border-line-strong bg-selected' : 'border-line bg-surface hover:border-line-strong/60'
              }`}
            >
              <CategoryIcon name={c.icon} size={22} strokeWidth={1.5} className="text-bronze" />
              <span className="flex-1 text-[15px] font-medium text-ink">{c.name}</span>
              {on && (
                <span aria-hidden="true" className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#a77b51] text-on-bronze">
                  <CheckIcon size={14} strokeWidth={2.2} />
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
