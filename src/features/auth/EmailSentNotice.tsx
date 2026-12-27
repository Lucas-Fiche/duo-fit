import { MailCheck } from 'lucide-react'
import type { ReactNode } from 'react'

/** "Confira seu e-mail": depois do cadastro e do pedido de senha nova. */
export function EmailSentNotice({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-4 text-center">
      <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-success-container text-success">
        <MailCheck className="size-7" aria-hidden />
      </span>
      <p className="font-display text-headline-md tracking-tight">Confira seu e-mail</p>
      <p className="text-body-md text-on-surface-variant">{children}</p>
      {action}
    </div>
  )
}
