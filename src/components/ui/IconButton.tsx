import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Texto para leitores de tela (o botão só mostra o ícone). */
  label: string
  children: ReactNode
}

/** Botão tátil só com ícone (voltar, fechar, editar). */
export function IconButton({ label, className, children, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'press-3d inline-flex size-10 shrink-0 items-center justify-center rounded-md [--press-depth:2px]',
        'border-2 border-stroke bg-surface-container-lowest text-on-surface',
        'disabled:opacity-40',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
