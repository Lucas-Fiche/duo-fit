import { CircleCheck } from 'lucide-react'
import { useEffect } from 'react'

/** Aviso curto que some sozinho (3 s), acima da navegação inferior. */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 3000)
    return () => window.clearTimeout(timer)
  }, [message, onDone])

  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-[calc(var(--nav-height)+var(--nav-safe)+1rem)] z-20 flex justify-center px-4"
    >
      <span className="inline-flex items-center gap-2 rounded-full border-2 border-b-4 border-success-line bg-success-container px-4 py-2 font-display text-label-lg font-extrabold text-on-success-container shadow-[0_6px_16px_-4px_rgb(25_28_29/0.25)]">
        <CircleCheck className="size-4 text-success" aria-hidden />
        {message}
      </span>
    </div>
  )
}
