import duoSeal from '@/assets/brand/selo-dupla-completa.webp'

/**
 * Selo "Treino de hoje: dupla completa", quando os dois do casal já treinaram.
 * Fica carimbado sobre um fio, nas cores dos corações, que fecha o grupo do casal.
 * WebP de 384px com fundo transparente, exibido a 128px: nítido em tela 3x.
 */
export function DuoCompleteSeal() {
  return (
    <div className="mt-4 flex items-center gap-3">
      <span className="h-0.5 flex-1 rounded-full bg-linear-to-r from-transparent to-coral-accent" aria-hidden />
      <img
        src={duoSeal}
        alt="Dupla completa: vocês dois já treinaram hoje"
        width={384}
        height={384}
        decoding="async"
        draggable={false}
        className="medal-pop h-auto w-32 shrink-0 select-none"
      />
      <span className="h-0.5 flex-1 rounded-full bg-linear-to-l from-transparent to-teal-accent" aria-hidden />
    </div>
  )
}
