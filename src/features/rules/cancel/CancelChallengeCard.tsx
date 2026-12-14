import { TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { PageSection } from '@/components/layout/PageSection'
import { Button, Card } from '@/components/ui'
import { CancelChallengeSheet } from './CancelChallengeSheet'

/**
 * Última seção da tela Regras. Explica as consequências antes de qualquer
 * botão; a confirmação de verdade acontece na folha (digitar o texto).
 */
export function CancelChallengeCard() {
  const [open, setOpen] = useState(false)

  return (
    <PageSection title="Cancelar desafio" icon={<TriangleAlert className="size-5 text-error" aria-hidden />}>
      <Card tone="danger" className="flex flex-col gap-3">
        <p className="text-body-sm text-on-surface-variant">
          O desafio termina agora para vocês dois,{' '}
          <strong className="text-on-surface">sem vencedor e sem prêmios</strong>. Os pontos e check-ins deixam de
          contar e <strong className="text-on-surface">não dá para desfazer</strong>. Seu parceiro recebe um aviso.
        </p>
        <Button variant="danger-outline" fullWidth onClick={() => setOpen(true)}>
          Cancelar desafio
        </Button>
        {open && <CancelChallengeSheet onClose={() => setOpen(false)} />}
      </Card>
    </PageSection>
  )
}
