import { forwardRef } from 'react'
import { CloseIcon, SearchIcon } from '../../components/icons'

interface Props {
  value: string
  onChange: (v: string) => void
}

/** İnce bej kenarlıklı, yuvarlatılmış arama alanı (“Konu ara...”). */
export const SearchField = forwardRef<HTMLInputElement, Props>(function SearchField({ value, onChange }, ref) {
  return (
    <form role="search" className="relative mt-[22px] px-[22px] md:px-0" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor="konu-ara" className="ufuk-sr-only">
        Konu ara
      </label>
      <SearchIcon
        size={21}
        strokeWidth={1.6}
        className="pointer-events-none absolute top-1/2 left-[40px] -translate-y-1/2 text-ink md:left-[18px]"
      />
      <input
        ref={ref}
        id="konu-ara"
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder="Konu ara..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-[48px] w-full appearance-none rounded-full border border-line bg-surface pr-12 pl-[53px] font-sans text-[15px] text-ink shadow-[inset_0_1px_2px_rgb(120_90_60/0.04)] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-line-strong focus:shadow-[0_0_0_3px_rgb(181_136_89/0.15)] md:pl-[50px] [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <button
          type="button"
          aria-label="Aramayı temizle"
          onClick={() => onChange('')}
          className="ufuk-pressable absolute top-1/2 right-[24px] inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:text-ink md:right-[2px]"
        >
          <CloseIcon size={18} />
        </button>
      )}
    </form>
  )
})
