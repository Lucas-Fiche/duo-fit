import { useMutation } from '@tanstack/react-query'
import { ChevronDown, CircleCheck, KeyRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, TextField } from '@/components/ui'
import { useRequiredUser } from '@/contexts/AuthContext'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'
import { changePassword, hasPasswordLogin, MIN_PASSWORD_LENGTH } from '@/services/auth.service'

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
  const [formError, setFormError] = useState<string | null>(null)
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

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (password.length < MIN_PASSWORD_LENGTH) {
      setFormError(`A nova senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`)
      return
    }
    if (password !== confirmation) {
      setFormError('As duas senhas novas não são iguais.')
      return
    }
    setFormError(null)
    save.mutate()
  }

  function toggle() {
    setIsOpen((open) => !open)
    setSaved(false)
    setFormError(null)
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
        <form id="change-password-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Ajuda o gerenciador de senhas a saber de qual conta é a senha. */}
          <input type="email" autoComplete="username" value={user.email ?? ''} readOnly hidden />
          {hasPassword && (
            <TextField
              label="Senha atual"
              type="password"
              autoComplete="current-password"
              required
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
            />
          )}
          <TextField
            label="Nova senha"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            hint={`Use pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`}
          />
          <TextField
            label="Confirme a nova senha"
            type="password"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
          <ErrorMessage message={formError ?? (save.error ? getErrorMessage(save.error) : null)} />
          <Button type="submit" variant="outline" fullWidth isLoading={save.isPending}>
            {hasPassword ? 'Salvar nova senha' : 'Criar senha'}
          </Button>
        </form>
      )}
    </div>
  )
}
