import { useRef, useState } from 'react'
import { getErrorMessage, isWrongCredentials } from '@/lib/errors'
import { readStorage, writeStorage } from '@/lib/storage'
import { signInWithEmail } from '@/services/auth.service'
import type { DevTestAccount } from './devTestAccounts'

/**
 * Senha das contas de teste, guardada só neste aparelho. Fica fora do
 * accountStorage de propósito: sair da conta não pode apagá-la, senão ela
 * seria pedida de novo a cada troca de perfil.
 */
const PASSWORD_KEY = 'duofit-dev:senha-teste'

/** Entrar com um toque nas contas de teste, com o mesmo login do formulário. */
export function useDevQuickLogin() {
  const [savedPassword] = useState(() => readStorage(PASSWORD_KEY) ?? '')
  const [password, setPassword] = useState(savedPassword)
  const [isAskingPassword, setIsAskingPassword] = useState(!savedPassword)
  const [passwordError, setPasswordError] = useState<string>()
  const [loginError, setLoginError] = useState<string | null>(null)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  // Trava imediata: dois toques rápidos chegam antes de o botão ser desabilitado.
  const isBusy = useRef(false)

  async function signIn(account: DevTestAccount) {
    if (isBusy.current) return
    setLoginError(null)
    if (!password) {
      setPasswordError('Digite a senha das contas de teste.')
      return
    }
    isBusy.current = true
    setPendingEmail(account.email)
    try {
      await signInWithEmail(account.email, password)
      // Só guarda a senha que funcionou. Daqui em diante, o guard da rota leva para a Home.
      writeStorage(PASSWORD_KEY, password)
    } catch (err) {
      setLoginError(`Falha ao entrar como ${account.name}: ${getErrorMessage(err)}`)
      if (isWrongCredentials(err)) setIsAskingPassword(true)
    } finally {
      isBusy.current = false
      setPendingEmail(null)
    }
  }

  return {
    password,
    changePassword: (value: string) => {
      setPassword(value)
      setPasswordError(undefined)
    },
    isAskingPassword,
    askPassword: () => {
      setPassword('')
      setIsAskingPassword(true)
    },
    passwordError,
    loginError,
    pendingEmail,
    signIn,
  }
}
