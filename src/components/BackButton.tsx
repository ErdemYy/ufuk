import { useLocation, useNavigate } from 'react-router'
import { IconButton } from './IconButton'
import { ChevronLeftIcon } from './icons'

/**
 * Uygulama içinden gelindiyse geçmişte geri gider; doğrudan bağlantıyla
 * açıldıysa güvenli bir yedek rotaya yönlendirir.
 */
export function BackButton({ fallback, tone = 'plain', label = 'Geri' }: { fallback: string; tone?: 'plain' | 'photo'; label?: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  return (
    <IconButton
      label={label}
      tone={tone}
      onClick={() => {
        if (location.key !== 'default' && window.history.length > 1) navigate(-1)
        else navigate(fallback)
      }}
    >
      <ChevronLeftIcon size={26} strokeWidth={1.7} />
    </IconButton>
  )
}
