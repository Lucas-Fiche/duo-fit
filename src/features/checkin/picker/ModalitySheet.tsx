import { CircleCheck, Plus } from 'lucide-react'
import { useState } from 'react'
import { ActivityIcon, Button, Sheet, TextField } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import { findWorkoutCategory, searchModalities } from '@/constants/activityCatalog'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import type { Activity } from '@/types/domain'
import { ModalitySearch } from '../ModalitySearch'
import { isChoiceDone, type MyDay } from '../selection'

/** Mesmo limite do banco (check_ins.modality_name). */
const MAX_NAME = 40

type Props = {
  activity: Activity
  day: MyDay
  onSelect: (modality: string) => void
  onClose: () => void
}

/**
 * Seletor de modalidades de uma categoria: busca no topo, lista das
 * modalidades e "Outra atividade" para digitar o que não estiver na lista.
 * Modalidade já registrada hoje fica bloqueada (1x por dia).
 */
export function ModalitySheet({ activity, day, onSelect, onClose }: Props) {
  const { duel } = useChallenge()
  const category = findWorkoutCategory(activity.category_key)
  const [query, setQuery] = useState('')
  const [customOpen, setCustomOpen] = useState(false)
  const [customName, setCustomName] = useState('')
  const modalities = searchModalities(query, category?.modalities ?? [])
  const scored = day.scoredActivityIds.has(activity.id)
  const points = formatPoints(Number(activity.points))

  const isDone = (name: string) => isChoiceDone({ activity, modality: name }, day)
  const custom = customName.trim()
  const customError =
    custom.length > MAX_NAME
      ? `Use no máximo ${MAX_NAME} letras.`
      : custom && isDone(custom)
        ? 'Você já registrou essa atividade hoje.'
        : undefined

  function openCustom() {
    // Começa com o que já foi digitado na busca (ex.: "remo" sem resultado).
    setCustomName(query.trim())
    setCustomOpen(true)
  }

  return (
    <Sheet
      title={activity.name}
      description={
        scored
          ? `Você já pontuou nesta categoria hoje no Placar Competitivo. ${duel ? 'Outra modalidade aparece no Diário, sem somar pontos.' : `Outra modalidade soma ${points} para a Meta do Casal 💜`}`
          : `Escolha a modalidade • ${points} no Placar Competitivo`
      }
      onClose={onClose}
      fullHeight
      variant="center"
    >
      <ModalitySearch value={query} onChange={setQuery} />

      {modalities.length === 0 && (
        <p className="py-2 text-center text-body-md text-on-surface-variant">
          Nenhuma modalidade encontrada para “{query.trim()}”.
        </p>
      )}

      <ul className="flex flex-col gap-2">
        {modalities.map((modality) => {
          const done = isDone(modality.name)
          return (
            <li key={modality.id}>
              <button
                type="button"
                disabled={done}
                onClick={() => onSelect(modality.name)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-md border-2 border-b-4 px-3 py-2.5 text-left',
                  'transition-[background-color,transform] duration-[120ms] active:scale-[0.99]',
                  done
                    ? 'cursor-not-allowed border-stroke bg-surface-container-low text-on-surface-variant active:scale-100'
                    : 'border-stroke bg-surface-container-lowest text-on-surface hover:bg-primary-soft',
                )}
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full',
                    done ? 'bg-surface-container-high' : 'bg-primary-soft text-primary',
                  )}
                >
                  <ActivityIcon icon={modality.icon} className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1 font-display text-title-md tracking-tight">{modality.name}</span>
                {done && (
                  <span className="inline-flex items-center gap-1 text-body-sm font-medium text-success">
                    <CircleCheck className="size-3.5" aria-hidden /> Feito hoje
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {customOpen ? (
        <div className="flex flex-col gap-2 rounded-md border-2 border-dashed border-stroke p-3">
          <TextField
            label="Outra atividade"
            placeholder="Ex.: Remo, Patinação"
            autoFocus
            maxLength={MAX_NAME + 10}
            value={customName}
            onChange={(event) => setCustomName(event.target.value)}
            error={customError}
          />
          <Button size="md" disabled={!custom || Boolean(customError)} onClick={() => onSelect(custom)}>
            Usar “{custom || '...'}”
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={openCustom}
          className="flex h-12 shrink-0 items-center justify-center gap-1 rounded-md border-2 border-dashed border-stroke font-display text-label-lg font-extrabold text-primary"
        >
          <Plus className="size-4" aria-hidden /> Outra atividade
        </button>
      )}
    </Sheet>
  )
}
