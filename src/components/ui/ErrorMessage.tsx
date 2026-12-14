import { CircleAlert } from 'lucide-react'

/** Caixa de erro inline (formulários e chamadas ao Supabase). */
export function ErrorMessage({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="flex items-start gap-2 rounded-md border-2 border-error-line bg-error-container px-3 py-2.5 text-body-sm text-on-error-container">
      <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </div>
  )
}
