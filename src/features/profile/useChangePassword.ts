import { useMutation } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'
import { useRequiredUser } from '@/contexts/AuthContext'
import { useFieldValidation } from '@/hooks/useFieldValidation'
import {
  confirmationError,
  currentPasswordError,
  newPasswordError,
  SAME_PASSWORD_MESSAGE,
} from '@/lib/formValidation'
import { showToast } from '@/lib/toast'
import { changePassword, hasPasswordLogin, WrongPasswordError } from '@/services/auth.service'

const EMPTY = { current: '', password: '', confirmation: '' }
export const PASSWORD_FIELD_IDS = {
  current: 'change-current',
  password: 'change-password',
  confirmation: 'change-confirmation',
}

/**
 * Formulário da sub-tela "Alterar senha". Quem entrou só pelo Google ainda não tem
 * senha: cria uma, sem informar a atual. `reset` limpa tudo ao sair da sub-tela.
 */
export function useChangePassword({ onSaved }: { onSaved: () => void }) {
  const user = useRequiredUser()
  const hasPassword = hasPasswordLogin(user)
  const [values, setValues] = useState(EMPTY)
  // Senha atual que o servidor já recusou: o erro some quando a pessoa digita outra.
  const [rejected, setRejected] = useState<string | null>(null)
  // Trava síncrona contra duplo toque: isPending só muda na próxima renderização.
  const savingRef = useRef(false)

  const { current, password, confirmation } = values
  const validation = useFieldValidation(
    () => ({
      current: hasPassword
        ? (currentPasswordError(current) ?? (current === rejected ? new WrongPasswordError().message : undefined))
        : undefined,
      password:
        newPasswordError(password) ?? (hasPassword && password === current ? SAME_PASSWORD_MESSAGE : undefined),
      confirmation: confirmationError(password, confirmation),
    }),
    PASSWORD_FIELD_IDS,
  )

  const save = useMutation({
    mutationFn: (input: { isNew: boolean; current: string; password: string }) =>
      changePassword({
        email: user.email ?? '',
        currentPassword: input.isNew ? null : input.current,
        newPassword: input.password,
      }),
    onSuccess: (_data, { isNew }) => {
      reset()
      showToast(isNew ? 'Senha criada' : 'Senha alterada')
      onSaved()
    },
    onError: (error, input) => {
      if (!(error instanceof WrongPasswordError)) return
      setRejected(input.current)
      document.getElementById(PASSWORD_FIELD_IDS.current)?.focus()
    },
    onSettled: () => {
      savingRef.current = false
    },
  })

  function reset() {
    setValues(EMPTY)
    setRejected(null)
    validation.reset()
    save.reset()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (savingRef.current || !validation.check()) return
    savingRef.current = true
    save.mutate({ isNew: !hasPassword, current, password })
  }

  return {
    email: user.email ?? '',
    hasPassword,
    values,
    setValue: (field: keyof typeof EMPTY, value: string) => setValues((old) => ({ ...old, [field]: value })),
    errors: validation.errors,
    /** Falha que não é de um campo (sem internet, muitas tentativas…). */
    error: save.error instanceof WrongPasswordError ? null : save.error,
    isPending: save.isPending,
    handleSubmit,
    reset,
  }
}
