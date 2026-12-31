import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

// text-input = 16px: abaixo disso o iPhone dá zoom ao focar o campo (issue #1).
const fieldClass =
  'w-full rounded-md bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 ' +
  // scroll-my: ao rolar até o campo, o rótulo e a mensagem de erro vêm junto.
  'scroll-my-9 border-2 border-stroke outline-none transition duration-[120ms] focus:border-coral focus:bg-surface-container-lowest ' +
  // Variante (e não classe solta): assim a borda vermelha sempre vence a cinza.
  'aria-[invalid=true]:border-error'

const REGULAR_TEXT = 'px-3.5 text-input'
// Número em destaque (ex.: peso): respiro igual dos dois lados, para ficar no centro mesmo com a unidade à direita.
const LARGE_TEXT = 'h-20 px-14 text-center font-display text-display-lg tabular'

type FieldWrapperProps = { label?: string; error?: string; hint?: string }

/** Erro (ou dica) embaixo do campo, ligado a ele pelo aria-describedby. */
function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error) {
    return (
      <span id={id} className="text-body-sm text-error">
        {error}
      </span>
    )
  }
  if (!hint) return null
  return (
    <span id={id} className="text-body-sm text-on-surface-variant">
      {hint}
    </span>
  )
}

type FieldProps = FieldWrapperProps & {
  id?: string
  /** Recebe o id e os atributos de acessibilidade que ligam o campo ao rótulo e à mensagem. */
  children: (control: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
}

/** Moldura dos campos: rótulo em cima, erro (ou dica) embaixo. */
function Field({ label, error, hint, id, children }: FieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="font-display text-label-lg font-extrabold text-on-surface">
          {label}
        </label>
      )}
      {children({
        id: inputId,
        'aria-invalid': Boolean(error),
        'aria-describedby': error || hint ? messageId : undefined,
      })}
      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  )
}

// Data/hora sem a aparência nativa (ver index.css): no iPhone o texto vai
// para o topo do campo. A linha com a altura interna (48px - 2×2px de
// borda) centraliza o texto na vertical.
const DATE_LINE = 'leading-[2.75rem]'
const isDateLike = (type?: string) => type === 'date' || type === 'time' || type === 'datetime-local'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> &
  FieldWrapperProps & {
    /** Ícone ou botão dentro do campo, à direita (ex.: cadeado, mostrar senha). */
    trailing?: ReactNode
    /** Campo alto com o valor grande e centralizado, para o modal de um número só. */
    large?: boolean
  }

/** Campo de texto com rótulo e mensagem de erro. */
export function TextField({ label, error, hint, className, id, trailing, large, ...rest }: TextFieldProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      {(control) => (
        <div className="relative">
          <input
            {...control}
            className={cn(
              fieldClass,
              large ? LARGE_TEXT : cn(REGULAR_TEXT, 'h-12', Boolean(trailing) && 'pr-12'),
              isDateLike(rest.type) && DATE_LINE,
              className,
            )}
            {...rest}
          />
          {trailing && (
            <span className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-on-surface-variant">
              {trailing}
            </span>
          )}
        </div>
      )}
    </Field>
  )
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldWrapperProps

/** Campo de texto com várias linhas. */
export function TextArea({ label, error, hint, className, id, ...rest }: TextAreaProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      {(control) => (
        <textarea {...control} className={cn(fieldClass, REGULAR_TEXT, 'min-h-24 resize-none py-2.5', className)} {...rest} />
      )}
    </Field>
  )
}
