import { BellOff, BellRing, CircleCheck, Send } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, ErrorMessage, Skeleton } from '@/components/ui'
import { usePushNotifications, type PushStatus } from '@/hooks/usePushNotifications'
import { getErrorMessage } from '@/lib/errors'

/** Mensagens para os casos em que não dá para ativar neste aparelho. */
const BLOCKED_MESSAGES: Partial<Record<PushStatus, string>> = {
  'not-configured':
    'As notificações push ainda não foram configuradas nesta publicação do app (falta a chave pública VAPID).',
  'ios-needs-install':
    'No iPhone, as notificações só funcionam com o DuoFit instalado na Tela de Início. Instale pelo card acima e abra o app pelo ícone.',
  unsupported: 'Este navegador não suporta notificações push. No Android, use o Chrome.',
  denied:
    'As notificações estão bloqueadas para o DuoFit. Libere nas configurações do navegador (ou do app instalado) e volte aqui.',
}

function Box({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3 rounded-md border-2 border-stroke bg-surface-container-low p-3">{children}</div>
}

/**
 * Liga/desliga o push NESTE aparelho. As preferências abaixo (quais avisos
 * receber) valem para a conta toda; este bloco decide se este celular recebe.
 */
export function PushDeviceSetting() {
  const { status, isLoading, enable, disable, test } = usePushNotifications()
  const error = enable.error ?? disable.error ?? test.error

  if (isLoading) return <Skeleton className="h-24 rounded-md" />

  const blocked = BLOCKED_MESSAGES[status]
  if (blocked) {
    return (
      <Box>
        <p className="flex items-start gap-2 text-body-sm text-on-surface-variant">
          <BellOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          {blocked}
        </p>
      </Box>
    )
  }

  if (status === 'enabled') {
    return (
      <Box>
        <p className="flex items-center gap-2 font-display text-title-md tracking-tight text-on-surface">
          <CircleCheck className="size-4 text-success" aria-hidden />
          Notificações ativadas neste aparelho
        </p>
        {test.isSuccess && (
          <p className="text-body-sm text-on-surface-variant">Teste enviado! Deve chegar em alguns segundos.</p>
        )}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="md"
            className="flex-1"
            leftIcon={<Send className="size-4" />}
            isLoading={test.isPending}
            onClick={() => test.mutate()}
          >
            Enviar teste
          </Button>
          <Button variant="tonal" size="md" isLoading={disable.isPending} onClick={() => disable.mutate()}>
            Desativar
          </Button>
        </div>
        <ErrorMessage message={error ? getErrorMessage(error) : null} />
      </Box>
    )
  }

  return (
    <Box>
      <p className="text-body-sm text-on-surface-variant">
        Receba no celular os check-ins do parceiro, as cutucadas e o lembrete de pesagem, mesmo com o app fechado.
      </p>
      <Button
        variant="cooperative"
        size="md"
        fullWidth
        leftIcon={<BellRing className="size-4" />}
        isLoading={enable.isPending}
        onClick={() => enable.mutate()}
      >
        Ativar notificações neste aparelho
      </Button>
      <ErrorMessage message={error ? getErrorMessage(error) : null} />
    </Box>
  )
}
