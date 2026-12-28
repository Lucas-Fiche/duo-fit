import { TicketX } from 'lucide-react'
import { Button, Card } from '@/components/ui'

type Props = {
  title: string
  body: string
  /** Código como veio no link, para a pessoa conferir. */
  code: string
  actionLabel: string
  onAction: () => void
}

/** O link de convite não serve (inválido, usado, cancelado ou encerrado): explica e oferece uma saída. */
export function InviteUnavailableCard({ title, body, code, actionLabel, onAction }: Props) {
  return (
    <Card className="flex flex-col items-center gap-3 px-6 py-8 text-center">
      <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
        <TicketX className="size-7" aria-hidden />
      </span>
      <h1 className="font-display text-headline-md tracking-tight">{title}</h1>
      <p className="text-body-sm text-on-surface-variant">{body}</p>
      <p className="rounded-md border-2 border-dashed border-stroke px-3 py-1 font-mono text-label-sm break-all text-on-surface-variant">{`Código: ${code || '(vazio)'}`}</p>
      <Button variant="tonal" fullWidth className="mt-2" onClick={onAction}>
        {actionLabel}
      </Button>
    </Card>
  )
}
