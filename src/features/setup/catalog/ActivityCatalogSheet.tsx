import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button, Sheet } from '@/components/ui'
import { MAX_ACTIVITIES } from '@/constants/activities'
import { ACTIVITY_CATALOG, searchCatalog } from '@/constants/activityCatalog'
import { cn } from '@/lib/cn'
import type { ActivityDraft } from '@/types/domain'
import { CatalogItemButton } from './CatalogItemButton'
import { CatalogSearch } from './CatalogSearch'
import { useCatalogSelection } from './useCatalogSelection'

type Props = {
  activities: ActivityDraft[]
  /** Aplica as mudanças: modalidades novas entram, as desmarcadas saem. */
  onConfirm: (add: ActivityDraft[], removeIds: string[]) => void
  /** Busca sem resultado → criar uma atividade personalizada com o texto digitado. */
  onCreateCustom: (name: string) => void
  onClose: () => void
}

const KIND_HINT = {
  workout: 'Treino físico • esforço de 1 a 5',
  habit: 'Hábito • sem nível de esforço',
}

/** Catálogo de Modalidades: busca + lista por categoria, várias escolhas por vez. */
export function ActivityCatalogSheet({ activities, onConfirm, onCreateCustom, onClose }: Props) {
  const [query, setQuery] = useState('')
  const selection = useCatalogSelection(activities)
  const categories = searchCatalog(query, ACTIVITY_CATALOG)

  function confirm() {
    onConfirm(selection.changes.add, selection.changes.removeIds)
    onClose()
  }

  function createCustom() {
    // Guarda o que já foi marcado antes de trocar para o formulário.
    onConfirm(selection.changes.add, selection.changes.removeIds)
    onCreateCustom(query.trim())
  }

  return (
    <Sheet
      title="Catálogo de modalidades"
      description="Toque para marcar quantas quiser. Pontos e comprovação dá para ajustar depois."
      onClose={onClose}
      fullHeight
      variant="center"
      footer={
        <div className="flex flex-col gap-2">
          <p
            className={cn('text-center text-body-sm', selection.isFull ? 'text-primary' : 'text-on-surface-variant')}
            aria-live="polite"
          >
            {selection.isFull
              ? `Limite de ${MAX_ACTIVITIES} atividades atingido. Desmarque uma para escolher outra.`
              : `O desafio terá ${selection.total} de ${MAX_ACTIVITIES} atividades.`}
          </p>
          <Button fullWidth onClick={confirm}>
            {selection.addCount > 0 ? `Adicionar selecionadas (${selection.addCount})` : 'Concluir'}
          </Button>
        </div>
      }
    >
      <CatalogSearch value={query} onChange={setQuery} />

      {categories.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <p className="text-body-md text-on-surface-variant">Nenhuma modalidade encontrada para “{query.trim()}”.</p>
          {!selection.isFull && (
            <Button variant="outline" size="md" onClick={createCustom}>
              <Plus className="size-4" aria-hidden /> Criar “{query.trim()}” como personalizada
            </Button>
          )}
        </div>
      ) : (
        categories.map((category) => (
          <section key={category.id} aria-labelledby={`catalogo-${category.id}`} className="flex flex-col gap-2">
            <div className="flex flex-col">
              <h3 id={`catalogo-${category.id}`} className="font-display text-title-md tracking-tight text-on-surface">
                {category.title}
              </h3>
              <span className="text-body-sm text-on-surface-variant">{KIND_HINT[category.kind]}</span>
            </div>
            <ul className="flex flex-col gap-2">
              {category.items.map((item) => {
                const selected = selection.isSelected(item.id)
                return (
                  <li key={item.id}>
                    <CatalogItemButton
                      item={item}
                      kind={category.kind}
                      selected={selected}
                      inChallenge={selection.isInChallenge(item.id)}
                      locked={!selected && selection.isFull}
                      onToggle={() => selection.toggle(item.id)}
                    />
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}
    </Sheet>
  )
}
