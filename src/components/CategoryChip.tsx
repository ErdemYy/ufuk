import { getCategory } from '../data/categories'
import type { CategoryId } from '../types/content'
import { CategoryIcon } from './icons'

interface Props {
  category: CategoryId
  /** sm: koleksiyon kartı · md: makale ve quiz */
  size?: 'sm' | 'md'
  className?: string
}

/** Referanstaki krem zeminli, bronz ikonlu küçük kategori etiketi. */
export function CategoryChip({ category, size = 'md', className = '' }: Props) {
  const c = getCategory(category)
  const sm = size === 'sm'
  return (
    <span
      className={`inline-flex items-center rounded-full bg-sand text-ink ${
        sm ? 'h-[22px] gap-[5px] pl-[6px] pr-[9px] text-[11.5px]' : 'h-[34px] gap-[7px] pl-[11px] pr-[15px] text-[13.5px]'
      } font-sans font-medium tracking-[-0.005em] ${className}`}
    >
      <CategoryIcon name={c.icon} size={sm ? 14 : 19} strokeWidth={sm ? 1.5 : 1.45} className="text-bronze" />
      {c.name}
    </span>
  )
}
