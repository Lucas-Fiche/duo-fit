import { Sheet } from '@/components/ui'
import { WeightForm } from '@/features/weight/WeightForm'
import type { WeightLog } from '@/types/domain'

type WeightDialogProps = {
  weekNumber: number
  /** Pesagem desta semana, se já existir (modo "Editar"). */
  existingLog: WeightLog | null
  onClose: () => void
}

/** Modal para registrar o peso da semana (centralizado: tem campo de texto). O "X" já fecha. */
export function WeightDialog({ weekNumber, existingLog, onClose }: WeightDialogProps) {
  return (
    <Sheet
      title={`Peso da semana ${weekNumber}`}
      description="Só você vê o seu peso. Ninguém mais tem acesso."
      onClose={onClose}
      variant="center"
    >
      <WeightForm existingLog={existingLog} onSaved={onClose} />
    </Sheet>
  )
}
