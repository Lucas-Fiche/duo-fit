import { useState } from 'react'
import { useAvatarSrc } from '@/hooks/useAvatarSrc'
import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import { isStoragePhotoSrc } from '@/lib/photoCache'
import type { PartnerColor } from '@/types/domain'

type AvatarProps = {
  name: string
  /** Caminho no bucket de avatares, URL externa (Google) ou prévia local (blob:). */
  src?: string | null
  color?: PartnerColor
  size?: 'sm' | 'md' | 'lg' | 'score' | 'xl'
  /** Anel de 3px (em vez de 2px): destaque do placar da Home. */
  thickRing?: boolean
  className?: string
}

const SIZES = {
  sm: 'size-10 text-label-lg',
  md: 'size-12 text-title-md',
  lg: 'size-[72px] text-headline-lg',
  // Placar Competitivo da Home: 80px, 88px a partir do sm.
  score: 'size-20 text-headline-lg sm:size-[88px]',
  xl: 'size-28 text-display-md',
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

/**
 * Foto do usuário com anel na cor do parceiro. Enquanto a foto carrega (ou
 * se ela falhar, ou não existir), aparecem as iniciais na cor da pessoa:
 * nunca fica um círculo vazio. A foto entra por cima com um fade curto.
 */
export function Avatar({ name, src: storedSrc, color, size = 'md', thickRing, className }: AvatarProps) {
  // Foto do bucket privado vira link temporário; até ele chegar, ficam as iniciais.
  const src = useAvatarSrc(storedSrc)
  const ring = color
    ? cn(
        thickRing ? 'ring-[3px]' : 'ring-2',
        'ring-offset-2 ring-offset-surface-container-lowest',
        PARTNER_STYLES[color].ring,
      )
    : ''
  const fallbackColors = color ? PARTNER_STYLES[color].solid : 'bg-surface-container-high text-on-surface'

  return (
    <span
      role={src ? 'img' : undefined}
      aria-label={src ? `Foto de ${name}` : name}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-extrabold',
        SIZES[size],
        fallbackColors,
        ring,
        className,
      )}
    >
      <span aria-hidden>{getInitials(name)}</span>
      {/* key: trocar de foto recomeça o fade (e o estado de carregamento). */}
      {src && <AvatarPhoto key={src} src={src} />}
    </span>
  )
}

type Status = 'loading' | 'loaded' | 'error'

function AvatarPhoto({ src }: { src: string }) {
  const [status, setStatus] = useState<Status>('loading')

  // Foto que já estava no cache pode terminar antes de o React ligar o onLoad.
  function checkCached(img: HTMLImageElement | null) {
    if (img?.complete && img.naturalWidth > 0) setStatus('loaded')
  }

  if (status === 'error') return null
  return (
    <img
      ref={checkCached}
      src={src}
      alt=""
      decoding="async"
      // Fotos do nosso Storage vão com CORS para o service worker poder guardá-las.
      crossOrigin={isStoragePhotoSrc(src) ? 'anonymous' : undefined}
      onLoad={() => setStatus('loaded')}
      onError={() => setStatus('error')}
      className={cn(
        'absolute inset-0 size-full object-cover transition-opacity duration-200 ease-(--ease-enter) motion-reduce:transition-none',
        status === 'loaded' ? 'opacity-100' : 'opacity-0',
      )}
    />
  )
}
