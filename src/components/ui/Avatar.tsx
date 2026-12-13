import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { PartnerColor } from '@/types/domain'

type AvatarProps = {
  name: string
  src?: string | null
  color?: PartnerColor
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const SIZES = {
  sm: 'size-8 text-label-sm',
  md: 'size-10 text-label-lg',
  lg: 'size-14 text-title-md',
  xl: 'size-24 text-headline-lg',
}

/** Foto do usuário com anel na cor do parceiro; sem foto, mostra as iniciais. */
export function Avatar({ name, src, color, size = 'md', className }: AvatarProps) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  const ring = color ? cn('ring-2 ring-offset-2 ring-offset-surface-container-lowest', PARTNER_STYLES[color].ring) : ''
  const fallbackColors = color ? PARTNER_STYLES[color].solid : 'bg-surface-container-high text-on-surface'

  if (src) {
    return <img src={src} alt={`Foto de ${name}`} className={cn('rounded-full object-cover', SIZES[size], ring, className)} />
  }

  return (
    <span
      aria-label={name}
      className={cn('inline-flex items-center justify-center rounded-full font-display', SIZES[size], fallbackColors, ring, className)}
    >
      {initials}
    </span>
  )
}
