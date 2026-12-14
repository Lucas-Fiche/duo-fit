import type { ReactNode } from 'react'

/** Lista numerada de passos (bolinha com o número + texto). */
export function InstallSteps({ steps }: { steps: ReactNode[] }) {
  return (
    <ol className="flex flex-col gap-3 rounded-md border-2 border-coral-line bg-surface-container-lowest p-3">
      {steps.map((step, index) => (
        <li key={index} className="flex items-start gap-3 text-body-sm text-on-surface">
          <span
            aria-hidden
            className="tabular flex size-6 shrink-0 items-center justify-center rounded-full bg-coral font-display text-label-sm font-extrabold text-white"
          >
            {index + 1}
          </span>
          <span className="pt-0.5">
            <span className="sr-only">{index + 1}. </span>
            {step}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** Ícone "desenhado" dentro do texto do passo, como aparece na tela do iPhone. */
export function StepIcon({ children }: { children: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex size-6 items-center justify-center rounded-lg border-2 border-stroke align-middle text-primary">
      {children}
    </span>
  )
}
