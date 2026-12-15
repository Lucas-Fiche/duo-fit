import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { PartnerColor } from '@/types/domain'

type AvatarProps = {
  name: string
  src?: string | null
  color?: PartnerColor
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Anel de 3px (em vez de 2px): destaque do placar da Home. */
  thickRing?: boolean
  className?: string
}

const SIZES = {
  sm: 'size-10 text-label-lg',
  md: 'size-12 text-title-md',
  lg: 'size-[72px] text-headline-lg',
  xl: 'size-28 text-display-md',
}

/** Foto do usuário com anel na cor do parceiro; sem foto, mostra as iniciais. */
export function Avatar({ name, src, color, size = 'md', thickRing, className }: AvatarProps) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  const ring = color
    ? cn(
        thickRing ? 'ring-[3px]' : 'ring-2',
        'ring-offset-2 ring-offset-surface-container-lowest',
        PARTNER_STYLES[color].ring,
      )
    : ''
  const fallbackColors = color ? PARTNER_STYLES[color].solid : 'bg-surface-container-high text-on-surface'

  if (src) {
    return <img src={src} alt={`Foto de ${name}`} className={cn('shrink-0 rounded-full object-cover', SIZES[size], ring, className)} />
  }

  return (
    <span
      aria-label={name}
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-display font-extrabold', SIZES[size], fallbackColors, ring, className)}
    >
      {initials}
    </span>
  )
}
