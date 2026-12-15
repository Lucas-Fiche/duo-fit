import { Button, Sheet } from '@/components/ui'

/** Confirmação ao fechar o Novo Check-in com algo preenchido. */
export function DiscardSheet({ onDiscard, onCancel }: { onDiscard: () => void; onCancel: () => void }) {
  return (
    <Sheet
      title="Descartar check-in?"
      description="O que você preencheu (atividade, foto e texto) não será salvo."
      onClose={onCancel}
    >
      <div className="flex flex-col gap-2">
        <Button variant="danger" fullWidth onClick={onDiscard}>
          Descartar
        </Button>
        <Button variant="tonal" fullWidth onClick={onCancel}>
          Continuar editando
        </Button>
      </div>
    </Sheet>
  )
}
