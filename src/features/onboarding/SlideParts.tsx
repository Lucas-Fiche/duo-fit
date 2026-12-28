import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { ACCENT_STYLES } from './accentStyles'
import type { SlideAccent, SlideArt, SlideRow } from './slideTypes'

/** Palavra-chave da linha, em negrito e mais escura. */
export function K({ children }: { children: ReactNode }) {
  return <strong className="font-bold text-slate-900">{children}</strong>
}

type ArtProps = {
  art: SlideArt
  accent: SlideAccent
  /** compact: arte menor no slide de instalação quando há passos/aviso abaixo. */
  compact?: boolean
  /** Só o 1º slide carrega já; os outros vêm do pré-carregamento feito ao abrir. */
  eager?: boolean
}

/** Ilustração 3D solta sobre um halo radial suave na cor do slide (sem moldura). */
export function SlideIllustration({ art, accent, compact, eager }: ArtProps) {
  return (
    <div className="relative flex shrink-0 justify-center">
      <span
        aria-hidden
        className={cn('absolute inset-x-0 inset-y-2 bg-radial to-transparent to-70%', ACCENT_STYLES[accent].halo)}
      />
      {'node' in art ? (
        <span aria-hidden className="relative flex w-full max-w-[330px] py-4 [@media(max-height:600px)]:max-w-[240px] [@media(max-height:600px)]:py-1">
          {art.node}
        </span>
      ) : (
        <img
          src={art.src}
          alt=""
          aria-hidden
          width={art.width}
          height={art.height}
          decoding="async"
          loading={eager ? 'eager' : 'lazy'}
          draggable={false}
          className={cn(
            'relative mx-auto w-full object-contain select-none',
            compact
              ? 'h-[150px] max-h-[22dvh] max-w-[240px] [@media(min-height:780px)]:h-[190px] [@media(min-height:780px)]:max-w-[280px]'
              : // Celular baixo (SE): no máx. 30% da tela; telas altas ganham mais arte.
                'h-[220px] max-h-[30dvh] max-w-[330px] sm:h-[260px] sm:max-w-[360px] [@media(min-height:780px)]:h-[280px] [@media(min-height:780px)]:max-h-[34dvh]',
          )}
        />
      )}
    </div>
  )
}

/** As 3 linhas curtas do slide: selo com ícone na cor do slide + texto com palavra-chave em negrito. */
export function SlideRows({ rows, accent }: { rows: SlideRow[]; accent: SlideAccent }) {
  return (
    <ul className="mx-auto w-full max-w-sm space-y-2.5 text-left">
      {rows.map(({ icon: Icon, content }, i) => (
        <li key={i} className="flex items-center gap-3">
          <span
            className={cn('flex size-8 shrink-0 items-center justify-center rounded-xl', ACCENT_STYLES[accent].badge)}
          >
            <Icon className="size-[18px]" aria-hidden />
          </span>
          <p className="text-[13.5px] leading-snug text-pretty text-slate-600 sm:text-sm">{content}</p>
        </li>
      ))}
    </ul>
  )
}
