import { ActivityIcon, Button, Sheet } from '@/components/ui'
import type { WorkoutCategory } from '@/constants/activityCatalog'

type Props = {
  category: WorkoutCategory
  onClose: () => void
}

/**
 * Lista (só leitura) das modalidades de uma categoria de treino, para o
 * casal ver tudo o que entra ao ativá-la no Setup.
 */
export function CategoryModalitiesSheet({ category, onClose }: Props) {
  const total = category.modalities.length

  return (
    <Sheet
      title={category.name}
      description={`${total} atividades disponíveis no check-in`}
      onClose={onClose}
      footer={
        <Button fullWidth onClick={onClose}>
          Entendi
        </Button>
      }
    >
      <ul className="flex flex-col gap-2">
        {category.modalities.map((modality) => (
          <li
            key={modality.id}
            className="flex items-center gap-3 rounded-md border-2 border-stroke bg-surface-container-lowest px-3 py-2.5"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
              <ActivityIcon icon={modality.icon} className="size-[18px]" />
            </span>
            <span className="font-display text-title-md tracking-tight text-on-surface">{modality.name}</span>
          </li>
        ))}
      </ul>
      <p className="text-body-sm text-on-surface-variant">
        Não achou a sua? No check-in, use “Outra atividade” para registrar qualquer modalidade desta categoria.
      </p>
    </Sheet>
  )
}
