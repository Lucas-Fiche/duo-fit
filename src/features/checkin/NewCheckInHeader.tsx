import { X } from 'lucide-react'
import { IconButton } from '@/components/ui'

/** Cabeçalho fixo do Novo Check-in, com o X que fecha o modal. */
export function NewCheckInHeader({ onClose }: { onClose: () => void }) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b-2 border-stroke bg-surface px-4 pt-4 pb-3">
      <div className="flex flex-col gap-0.5">
        <span className="font-display text-label-lg font-extrabold text-on-surface-variant">Registro diário</span>
        <h1 className="font-display text-headline-lg font-black tracking-tight text-on-surface">Novo Check-in</h1>
      </div>
      <IconButton label="Fechar" onClick={onClose}>
        <X className="size-5" />
      </IconButton>
    </header>
  )
}
