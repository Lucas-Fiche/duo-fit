import { Button, Sheet } from '@/components/ui'
import { SlideIllustration, SlideRows } from './SlideParts'
import { DUELS_SLIDE } from './slides'

type Props = { onClose: () => void; onOpenTutorial: () => void }

/** Aviso único para quem já tinha visto o tutorial: só o slide das duas modalidades. */
export function DuelsNews({ onClose, onOpenTutorial }: Props) {
  const { art, accent, title, rows } = DUELS_SLIDE
  return (
    <Sheet
      title={title}
      description="Novidade no DuoFit"
      hero={
        <div className="w-full">
          <SlideIllustration art={art} accent={accent} eager />
        </div>
      }
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-2">
          <Button fullWidth onClick={onClose}>
            Entendi
          </Button>
          <Button fullWidth variant="tonal" onClick={onOpenTutorial}>
            Ver tutorial completo
          </Button>
        </div>
      }
    >
      <SlideRows rows={rows} accent={accent} />
    </Sheet>
  )
}
