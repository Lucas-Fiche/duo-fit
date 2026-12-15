import { cn } from '@/lib/cn'
import { MASCOT_IMAGES, type MascotPose } from './mascotImages'

export type { MascotPose }

type MascotProps = {
  pose: MascotPose
  /** Largura (ex.: 'w-40'); a altura segue a proporção da imagem. */
  className?: string
  /** Abaixo da dobra? Deixa o navegador baixar só quando estiver perto. */
  lazy?: boolean
}

/**
 * Ilustração decorativa: o texto ao lado sempre diz o mesmo, então o leitor
 * de tela ignora a imagem (alt vazio).
 */
export function Mascot({ pose, className, lazy = false }: MascotProps) {
  const { src, width, height } = MASCOT_IMAGES[pose]
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={width}
      height={height}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      draggable={false}
      className={cn('h-auto shrink-0 select-none', className)}
    />
  )
}
