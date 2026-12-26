import { Scale } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Botão roxo redondo da Home (mesmo tamanho e posição do botão do Livro de
 * Conquistas no Diário) que lembra de registrar o peso da semana.
 * Entra com o "pulinho" da medalha, desligado com movimento reduzido.
 */
export function WeightFab({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Registrar o peso desta semana"
      className={cn(
        'medal-pop fixed z-10 inline-flex size-16 items-center justify-center rounded-full',
        'right-[max(1rem,calc((100vw-28rem)/2+1rem))] bottom-[calc(var(--nav-height)+var(--nav-safe)+1rem)]',
        'border-2 border-b-4 border-tertiary-shade bg-tertiary text-on-tertiary shadow-[0_6px_16px_-4px_rgb(115_46_228/0.45)]',
        'transition duration-[120ms] ease-out active:translate-y-0.5 active:border-b-2',
      )}
    >
      <Scale className="size-7" strokeWidth={2.25} aria-hidden />
      {/* Pontinho de "pendente" no canto, como um aviso. */}
      <span aria-hidden className="absolute top-0.5 right-0.5 size-3.5 rounded-full border-2 border-white bg-primary" />
    </button>
  )
}
