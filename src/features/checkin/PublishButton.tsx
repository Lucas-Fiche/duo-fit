import { Droplet, Send } from 'lucide-react'
import { Button } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import { formatLiters } from '@/constants/water'
import type { Activity } from '@/types/domain'

type PublishButtonProps = {
  activity: Activity | null
  /** Falta a foto obrigatória da atividade. */
  missingPhoto: boolean
  /** Meta de Água: ml que faltam para os 100% (0 = meta batida). */
  waterMissingMl: number
  isLoading: boolean
  disabled: boolean
  onClick: () => void
}

/** Botão "Publicar Check-in" do rodapé: o texto explica o que falta para publicar. */
export function PublishButton({
  activity,
  missingPhoto,
  waterMissingMl,
  isLoading,
  disabled,
  onClick,
}: PublishButtonProps) {
  const isWater = activity?.is_water ?? false

  function label() {
    if (isWater && activity) {
      return waterMissingMl > 0
        ? `Faltam ${formatLiters(waterMissingMl)} para bater sua meta e pontuar hoje`
        : `Bati minha meta de água! (${formatPoints(activity.points)})`
    }
    return missingPhoto ? 'Adicione a foto para publicar' : 'Publicar Check-in'
  }

  // Ícone do lucide (nunca emoji no botão): gota na Meta de Água, avião de papel nos demais.
  function icon() {
    return isWater ? <Droplet className="size-4 shrink-0" aria-hidden /> : <Send className="size-4" aria-hidden />
  }

  return (
    <Button fullWidth isLoading={isLoading} disabled={disabled} onClick={onClick} leftIcon={icon()}>
      {label()}
    </Button>
  )
}
