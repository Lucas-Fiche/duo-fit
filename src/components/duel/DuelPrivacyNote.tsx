import { ShieldCheck } from 'lucide-react'
import { cardClasses } from '@/components/ui'

/** O que os quatro veem e o que fica só com o casal. Mostrado antes de entrar no duelo. */
export function DuelPrivacyNote() {
  return (
    <section
      aria-label="Privacidade no duelo"
      className={cardClasses({ className: 'flex gap-3 p-4 text-body-sm text-on-surface-variant' })}
    >
      <ShieldCheck className="size-5 shrink-0 text-secondary" aria-hidden />
      <div className="flex flex-col gap-1">
        <p>
          <strong className="text-on-surface">Os 4 participantes veem:</strong> nome, foto de perfil, check-ins (com
          foto e legenda), pontos, sequência e quem tirou Day Off.
        </p>
        <p>
          <strong className="text-on-surface">Só o seu casal vê:</strong> litros de água, motivo do Day Off e
          conquistas.
        </p>
        <p>
          <strong className="text-on-surface">Ninguém além de você vê:</strong> o seu peso.
        </p>
      </div>
    </section>
  )
}
