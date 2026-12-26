import { Lock } from 'lucide-react'
import { Sheet } from '@/components/ui'
import { WeightForm } from '@/features/weight/WeightForm'

type WeeklyWeightSheetProps = {
  onClose: () => void
  onIgnore: () => void
}

/**
 * Modal do botão roxo: registra o peso que falta nesta semana (ou ignora a
 * semana). O "índice de evolução" é a linha de peso da aba Evolução.
 */
export function WeeklyWeightSheet({ onClose, onIgnore }: WeeklyWeightSheetProps) {
  return (
    <Sheet title="Peso da semana" onClose={onClose} variant="center">
      <WeightForm
        onSaved={onClose}
        intro={
          <>
            <p className="text-body-md text-on-surface-variant">
              Você ainda não lançou seu peso nesta semana. Os pesos registrados toda semana servem para montar um{' '}
              <strong className="font-bold text-on-surface">índice de evolução</strong> pessoal, ajudando você a
              acompanhar seu progresso ao longo do tempo, além de ajustar sua meta diária de água.
            </p>
            <p className="flex items-start gap-2.5 rounded-2xl bg-tertiary-soft p-3 text-body-sm text-on-surface">
              <Lock className="mt-0.5 size-4 shrink-0 text-tertiary" aria-hidden />
              <span>
                <strong className="font-bold">100% privado:</strong> seu peso e seu índice de evolução ficam visíveis
                apenas para você. Ninguém mais tem acesso a esses dados.
              </span>
            </p>
          </>
        }
        renderSecondary={(isSaving) => (
          // Secundário em texto discreto: não compete com "Salvar peso".
          <button
            type="button"
            disabled={isSaving}
            onClick={onIgnore}
            className="min-h-11 rounded-full px-4 font-display text-label-lg font-extrabold text-on-surface-variant underline-offset-4 hover:underline disabled:opacity-50"
          >
            Ignorar peso desta semana
          </button>
        )}
      />
    </Sheet>
  )
}
