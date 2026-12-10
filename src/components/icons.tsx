import type { ReactElement, SVGProps } from 'react'

/**
 * Ufuk ikon seti — referanstaki ince, yuvarlak uçlu çizgi karakterine göre
 * çizilmiştir (24×24, varsayılan çizgi 1.6). Dekoratif ikonlar aria-hidden'dır;
 * erişilebilir ad her zaman ikonu saran düğmede verilir.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number }

function Base({ size = 24, strokeWidth = 1.6, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const BellIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M6.2 16.6V11a5.8 5.8 0 0 1 11.6 0v5.6l1.5 1.6H4.7l1.5-1.6Z" />
    <path d="M10 20.4a2.2 2.2 0 0 0 4 0" />
  </Base>
)

export const UserIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="8.2" r="3.7" />
    <path d="M4.8 20.2c.6-3.6 3.5-5.7 7.2-5.7s6.6 2.1 7.2 5.7c.1.5-.3.8-.8.8H5.6c-.5 0-.9-.3-.8-.8Z" />
  </Base>
)

export const SearchIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="10.8" cy="10.8" r="6.6" />
    <path d="m15.7 15.7 4.6 4.6" />
  </Base>
)

export const ArrowRightIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 12h15" />
    <path d="m13.5 6 6 6-6 6" />
  </Base>
)

export const ChevronLeftIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m15 4.8-7.2 7.2 7.2 7.2" />
  </Base>
)

export const ChevronDownIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
  </Base>
)

export const BookmarkIcon = ({ filled = false, ...p }: IconProps & { filled?: boolean }) => (
  <Base {...p}>
    <path d="M6.6 3.8h10.8v16.6L12 16.4l-5.4 4V3.8Z" fill={filled ? 'currentColor' : 'none'} />
  </Base>
)

export const ShareIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.6v11" />
    <path d="m8 7.4 4-3.8 4 3.8" />
    <path d="M8.6 10.4H6.3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h11.4a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2.3" />
  </Base>
)

export const PlusIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4.5v15M4.5 12h15" />
  </Base>
)

export const SlidersIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 6.5h9M17.5 6.5H20M4 12h3M11.5 12H20M4 17.5h10M18.5 17.5H20" />
    <circle cx="15.2" cy="6.5" r="2" />
    <circle cx="9.2" cy="12" r="2" />
    <circle cx="16.2" cy="17.5" r="2" />
  </Base>
)

export const ClockIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.4" />
    <path d="M12 7.4V12l3 2" />
  </Base>
)

export const CheckIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m6 12.4 4 3.8 8-8.4" />
  </Base>
)

export const CloseIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
)

export const BoltIcon = (p: IconProps) => (
  <Base {...p} strokeWidth={0}>
    <path d="M13.6 2.4 5.2 13.2c-.3.4 0 .9.5.9h5.1l-1.6 7.3c-.1.5.6.8.9.4l8.5-10.9c.3-.4 0-.9-.5-.9h-5.2l1.6-7.2c.1-.5-.6-.8-.9-.4Z" fill="currentColor" />
  </Base>
)

export const HomeIcon = ({ filled = false, ...p }: IconProps & { filled?: boolean }) => (
  <Base {...p}>
    <path
      d="M4.2 10.4 12 4l7.8 6.4v8.8a1 1 0 0 1-1 1h-4.3v-5.6h-5v5.6H5.2a1 1 0 0 1-1-1v-8.8Z"
      fill={filled ? 'currentColor' : 'none'}
    />
  </Base>
)

/* — Kategori ikonları (bronz, ince çizgi) — */

export const AtomIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <ellipse cx="12" cy="12" rx="9.4" ry="3.7" />
    <ellipse cx="12" cy="12" rx="9.4" ry="3.7" transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="9.4" ry="3.7" transform="rotate(120 12 12)" />
  </Base>
)

export const ChipIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="1.4" />
    <rect x="9.6" y="9.6" width="4.8" height="4.8" rx=".6" />
    <path d="M9 3v3.2M12 3v3.2M15 3v3.2M9 17.8V21M12 17.8V21M15 17.8V21M3 9h3.2M3 12h3.2M3 15h3.2M17.8 9H21M17.8 12H21M17.8 15H21" />
  </Base>
)

export const BrainIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 5.2c-.8-1.3-2.1-1.9-3.4-1.6-1.4.3-2.3 1.4-2.4 2.8-1.6.3-2.7 1.8-2.4 3.4-1 .8-1.3 2.2-.8 3.4-.7 1.1-.6 2.6.3 3.6.2 1.7 1.7 3 3.4 2.9.7 1.2 2.1 1.8 3.4 1.4.8-.2 1.5-.8 1.9-1.5V5.2Z" />
    <path d="M12 5.2c.8-1.3 2.1-1.9 3.4-1.6 1.4.3 2.3 1.4 2.4 2.8 1.6.3 2.7 1.8 2.4 3.4 1 .8 1.3 2.2.8 3.4.7 1.1.6 2.6-.3 3.6-.2 1.7-1.7 3-3.4 2.9-.7 1.2-2.1 1.8-3.4 1.4-.8-.2-1.5-.8-1.9-1.5" />
    <path d="M8.2 7.8c.9.1 1.6.8 1.7 1.7M6.4 12.3c1 0 1.9.6 2.2 1.5M8.6 16.6c.3-.9 1.1-1.5 2-1.6M15.8 7.8c-.9.1-1.6.8-1.7 1.7M17.6 12.3c-1 0-1.9.6-2.2 1.5M15.4 16.6c-.3-.9-1.1-1.5-2-1.6" />
  </Base>
)

export const ColumnsIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.4 8.6 12 3.6l8.6 5H3.4Z" />
    <path d="M4.4 8.6v1.4h15.2V8.6" />
    <path d="M6.2 10v8M9.4 10v8M12.6 10v8M15.8 10v8M18.6 10v8" />
    <path d="M4.4 18h15.2M3.2 20.4h17.6" />
  </Base>
)

export const CircuitIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="5" width="17" height="11.5" rx="1.6" />
    <path d="M9 20h6M12 16.5V20" />
    <path d="m8.6 9 -2 1.8 2 1.8M15.4 9l2 1.8-2 1.8M13 8.4l-2 5" />
  </Base>
)

/* — Profil — */

export const HistoryIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.2 12a7.8 7.8 0 1 0 2.3-5.5L4.2 8.8" />
    <path d="M4.2 4.6v4.2h4.2" />
    <path d="M12 8v4.2l2.8 1.7" />
  </Base>
)

export const BookOpenIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 6.6c-1.8-1.4-4.4-2-7.6-1.8v13c3.2-.2 5.8.4 7.6 1.8 1.8-1.4 4.4-2 7.6-1.8v-13c-3.2-.2-5.8.4-7.6 1.8Z" />
    <path d="M12 6.6v13" />
  </Base>
)

export const SparkIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.6 2.6M15.4 15.4 18 18M6 18l2.6-2.6M15.4 8.6 18 6" />
  </Base>
)

export const SettingsIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 13.5a7.7 7.7 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.5 7.5 0 0 0-2.6-1.5L14.1 2.6h-4.2l-.4 2.4a7.5 7.5 0 0 0-2.6 1.5l-2.3-.9-2 3.4 2 1.5a7.7 7.7 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.5 7.5 0 0 0 2.6 1.5l.4 2.4h4.2l.4-2.4a7.5 7.5 0 0 0 2.6-1.5l2.3.9 2-3.4-2-1.5Z" />
  </Base>
)

export const ChevronRightIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m9 4.8 7.2 7.2L9 19.2" />
  </Base>
)


export const PlanetIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="5.6" />
    <path d="M6.9 14.6C3.6 16.9 2.4 19 3.3 19.8c1.4 1.3 6.7-1.1 11.8-5.4 5.1-4.3 8.2-9 6.8-10.3-.8-.8-3 0-5.9 1.9" />
  </Base>
)

export const DnaIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M7 3c0 5 10 6 10 9s-10 4-10 9" />
    <path d="M17 3c0 5-10 6-10 9s10 4 10 9" />
    <path d="M8.6 6h6.8M9.6 9h4.8M9.6 15h4.8M8.6 18h6.8" />
  </Base>
)

export const ScrollIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M7 4.5h10.5a2 2 0 0 1 2 2V8H17" />
    <path d="M17 6.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.5h9.5V18a2 2 0 0 0 2 2" />
    <path d="M7 4.5a2 2 0 0 0-2 2v10M9 9h5M9 12h5" />
  </Base>
)

export const GlobeIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5Z" />
  </Base>
)

export const PaletteIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.6c-4.9 0-8.6 3.6-8.6 8.2 0 4.4 3.6 8.4 8 8.4 1.5 0 2.2-.9 2.2-1.9 0-1.4-1.3-1.8-1.3-3 0-.9.7-1.6 1.7-1.6h2.4c2.6 0 4.3-1.6 4.3-4C20.7 6.4 16.9 3.6 12 3.6Z" />
    <circle cx="8" cy="10.6" r="1" />
    <circle cx="11.2" cy="7.4" r="1" />
    <circle cx="15.4" cy="8" r="1" />
  </Base>
)

export const SigmaIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M17.5 6.5V4.5h-11l6 7.5-6 7.5h11v-2" />
  </Base>
)

export const LeafIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 19c0-8 5-13.5 14.5-14.5C19.5 14 14 19 6.5 19" />
    <path d="M5 19c2.5-4.2 5.6-7.3 9.5-9.5" />
  </Base>
)

export const MoreIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="6" cy="12" r="1.1" fill="currentColor" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" />
    <circle cx="18" cy="12" r="1.1" fill="currentColor" />
  </Base>
)

export const NoteIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 3.8h8.6l3.6 3.6v12.8H6z" />
    <path d="M14.4 3.8v3.8h3.8M9 12h6M9 15.5h4.2" />
  </Base>
)

export const ListIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 7h10.5M9 12h10.5M9 17h10.5" />
    <circle cx="5" cy="7" r=".9" fill="currentColor" />
    <circle cx="5" cy="12" r=".9" fill="currentColor" />
    <circle cx="5" cy="17" r=".9" fill="currentColor" />
  </Base>
)

export const FolderIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.8 7.2a1.7 1.7 0 0 1 1.7-1.7h3.9l1.9 2h7.2a1.7 1.7 0 0 1 1.7 1.7v8.4a1.7 1.7 0 0 1-1.7 1.7H5.5a1.7 1.7 0 0 1-1.7-1.7Z" />
  </Base>
)

export const TextSizeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 18 8 6.5 12.5 18M5.2 14h5.6M14 18l3-7.5 3 7.5M15 15.6h4" />
  </Base>
)

export const LinkIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2" />
  </Base>
)

export const ImageIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.8" y="4.8" width="16.4" height="14.4" rx="2" />
    <circle cx="9" cy="9.8" r="1.6" />
    <path d="m4.5 17.5 5-4.6 3.4 3 2.6-2.2 4 3.6" />
  </Base>
)

export const TrashIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.8 12.2h9.4L17.5 7M10.2 10.5v5.4M13.8 10.5v5.4" />
  </Base>
)

export const EditIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M14.8 5.2 18.8 9.2 9 19H5v-4z" />
    <path d="m13 7 4 4" />
  </Base>
)

export const DownloadIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4v11M7.5 10.6 12 15l4.5-4.4M5 19.5h14" />
  </Base>
)

export const UploadIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 15.5v-11M7.5 9 12 4.5 16.5 9M5 19.5h14" />
  </Base>
)

export const LockIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="5.2" y="10.4" width="13.6" height="9.6" rx="2" />
    <path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6" />
  </Base>
)

export const InfoIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5.2M12 7.9v.1" />
  </Base>
)

export const HeartIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4c0 5.3-7.5 9.7-7.5 9.7Z" />
  </Base>
)

export const CameraIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 8.6A1.6 1.6 0 0 1 5.6 7h2.2l1.5-2.2h5.4L16.2 7h2.2A1.6 1.6 0 0 1 20 8.6v9A1.6 1.6 0 0 1 18.4 19.2H5.6A1.6 1.6 0 0 1 4 17.6Z" />
    <circle cx="12" cy="12.6" r="3.4" />
  </Base>
)

export const XCircleIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6" />
  </Base>
)

export const CheckCircleIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8.4 12.2 2.4 2.4 4.8-5" />
  </Base>
)

export const RefreshIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9" />
    <path d="M19.5 4.5V9H15" />
  </Base>
)

export const WifiOffIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 3.5l17 17M8.6 13.2a5 5 0 0 1 5.4-1M5.4 10.2a9.5 9.5 0 0 1 4-2.4M13.8 7.6a9.6 9.6 0 0 1 4.8 2.6M12 17.6v.1" />
  </Base>
)

const CATEGORY_ICONS: Record<string, (p: IconProps) => ReactElement> = {
  atom: AtomIcon,
  chip: ChipIcon,
  brain: BrainIcon,
  columns: ColumnsIcon,
  circuit: CircuitIcon,
  planet: PlanetIcon,
  dna: DnaIcon,
  scroll: ScrollIcon,
  globe: GlobeIcon,
  palette: PaletteIcon,
  sigma: SigmaIcon,
  leaf: LeafIcon,
}

export function CategoryIcon({ name, ...p }: IconProps & { name: string }) {
  const Icon = CATEGORY_ICONS[name] ?? AtomIcon
  return <Icon {...p} />
}
