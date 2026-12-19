import { useMutation } from '@tanstack/react-query'
import { ChevronDown, CircleCheck, KeyRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, TextField } from '@/components/ui'
import { useRequiredUser } from '@/contexts/AuthContext'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'
import { useFieldValidation } from '@/hooks/useFieldValidation'
import { confirmationError, currentPasswordError, newPasswordError, PASSWORD_HINT } from '@/lib/formValidation'
import { changePassword, hasPasswordLogin } from '@/services/auth.service'

/**
 * "Alterar senha" dentro do Editar perfil. Começa recolhida e tem o próprio
 * botão de salvar: uma falha aqui não atrapalha a troca de nome ou foto.
 * Quem entrou só pelo Google ainda não tem senha: vê "Criar uma senha", sem
 * o campo de senha atual.
 */
export function ChangePasswordSection() {
  const user = useRequiredUser()
  const hasPassword = hasPasswordLogin(user)
  const [isOpen, setIsOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [saved, setSaved] = useState(false)

  const save = useMutation({
    mutationFn: () =>
      changePassword({ email: user.email ?? '', currentPassword: hasPassword ? current : null, newPassword: password }),
    onSuccess: () => {
      // Recolhe e limpa os campos: senha não fica na tela depois de salva.
      setIsOpen(false)
      setSaved(true)
      setCurrent('')
      setPassword('')
      setConfirmation('')
    },
  })

  const validation = useFieldValidation(
    () => ({
      current: hasPassword ? currentPasswordError(current) : undefined,
      password: newPasswordError(password),
      confirmation: confirmationError(password, confirmation),
    }),
    { current: 'change-current', password: 'change-password', confirmation: 'change-confirmation' },
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!validation.check()) return
    save.mutate()
  }

  function toggle() {
    setIsOpen((open) => !open)
    setSaved(false)
    validation.reset()
    save.reset()
  }

  const title = hasPassword ? 'Alterar senha' : 'Criar uma senha'

  return (
    <div className="flex flex-col gap-4 border-t-2 border-stroke pt-4">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls="change-password-form"
        className="flex items-center gap-3 text-left"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-container-low text-on-surface-variant">
          <KeyRound className="size-5" aria-hidden />
        </span>
        <span className="flex flex-1 flex-col">
          <span className="font-display text-title-md tracking-tight text-on-surface">{title}</span>
          {!hasPassword && (
            <span className="text-body-sm text-on-surface-variant">Para entrar também com e-mail e senha.</span>
          )}
        </span>
        <ChevronDown
          className={cn('size-5 text-on-surface-variant transition-transform', isOpen && 'rotate-180')}
          aria-hidden
        />
      </button>

      {saved && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-md border-2 border-success-line bg-success-container px-3 py-2.5 font-display text-label-lg font-extrabold text-on-success-container"
        >
          <CircleCheck className="size-4 shrink-0 text-success" aria-hidden />
          {hasPassword ? 'Senha alterada! Use a nova da próxima vez que entrar.' : 'Senha criada!'}
        </p>
      )}

      {isOpen && (
        <form id="change-password-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Ajuda o gerenciador de senhas a saber de qual conta é a senha. */}
          <input type="email" autoComplete="username" value={user.email ?? ''} readOnly hidden />
          {hasPassword && (
            <TextField
              id="change-current"
              label="Senha atual"
              type="password"
              autoComplete="current-password"
              required
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              error={validation.errors.current}
            />
          )}
          <TextField
            id="change-password"
            label="Nova senha"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            hint={PASSWORD_HINT}
            error={validation.errors.password}
          />
          <TextField
            id="change-confirmation"
            label="Confirme a nova senha"
            type="password"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            error={validation.errors.confirmation}
          />
          <ErrorMessage message={save.error ? getErrorMessage(save.error) : null} />
          <Button type="submit" variant="outline" fullWidth isLoading={save.isPending}>
            {hasPassword ? 'Salvar nova senha' : 'Criar senha'}
          </Button>
        </form>
      )}
    </div>
  )
}
