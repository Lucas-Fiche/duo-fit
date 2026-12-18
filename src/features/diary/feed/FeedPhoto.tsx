import { ImageOff } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Skeleton } from '@/components/ui'
import { cn } from '@/lib/cn'

type Status = 'loading' | 'loaded' | 'error'

type FeedPhotoProps = {
  src: string
  alt: string
  /** Primeira foto da lista: baixa na hora e com prioridade (as outras, só perto da tela). */
  priority?: boolean
  /**
   * Algo saltando do canto superior direito da foto (ex.: selo de treino em
   * casal). Fica fora do recorte da foto, então pode passar da borda dela.
   */
  badge?: ReactNode
  className?: string
}

/**
 * Foto do check-in num quadro 4:3 de tamanho fixo. Enquanto baixa, mostra o
 * brilho do Skeleton; quando chega, aparece com um fade curto. Assim o card
 * não muda de altura e a foto não "pula" na tela.
 */
export function FeedPhoto({ src, alt, priority = false, badge, className }: FeedPhotoProps) {
  const [status, setStatus] = useState<Status>('loading')

  // Foto que já estava no cache do navegador pode terminar de carregar antes
  // do React ligar o onLoad; o ref confere isso logo que a <img> é criada.
  function checkCached(img: HTMLImageElement | null) {
    if (img?.complete && img.naturalWidth > 0) setStatus('loaded')
  }

  return (
    // Wrapper sem recorte (o selo pode sair da foto); o recorte fica só no quadro da foto.
    <div className={cn('relative', className)}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-surface-container-high">
        {status === 'loading' && <Skeleton className="absolute inset-0 rounded-none" />}

        {status === 'error' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-on-surface-variant">
            <ImageOff className="size-6" aria-hidden />
            <span className="text-body-sm">Não foi possível carregar a foto</span>
          </div>
        ) : (
          <img
            ref={checkCached}
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            // CORS: deixa o service worker guardar a foto no aparelho (ver sw.ts).
            crossOrigin="anonymous"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className={cn(
              'size-full object-cover transition-opacity duration-200 ease-(--ease-enter) motion-reduce:transition-none',
              status === 'loaded' ? 'opacity-100' : 'opacity-0',
            )}
          />
        )}
      </div>
      {badge && <div className="absolute -top-6 -right-1 z-10">{badge}</div>}
    </div>
  )
}
