import type { User } from '@supabase/supabase-js'
import { AppError, isWrongCredentials } from '@/lib/errors'
import { createIsolatedClient, supabase } from '@/lib/supabase'
import { unregisterDeviceOnSignOut } from './push.service'

/** Login com e-mail e senha. */
export async function signInWithEmail(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

/**
 * Cadastro com e-mail e senha.
 * Retorna `needsConfirmation: true` quando o projeto exige confirmar o
 * e-mail (o Supabase não devolve sessão até o usuário clicar no link).
 */
export async function signUpWithEmail(name: string, email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name }, // lido pelo trigger handle_new_user → profiles.display_name
      emailRedirectTo: window.location.origin,
    },
  })
  if (error) throw error
  return { needsConfirmation: !data.session }
}

/** Rota que recebe o link do e-mail de "Esqueci minha senha". */
export const RESET_PASSWORD_PATH = '/redefinir-senha'

/**
 * Envia o e-mail com o link para criar uma senha nova. O link abre o app
 * já com uma sessão de recuperação, na tela de redefinir senha.
 */
export async function sendPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}${RESET_PASSWORD_PATH}`,
  })
  if (error) throw error
}

/** Grava a senha nova da conta logada (usada depois do link de recuperação). */
export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
}

/** Formas de entrar ligadas à conta ("email", "google"). */
function loginProviders(user: User): (string | undefined)[] {
  return (user.app_metadata.providers as string[] | undefined) ?? [user.app_metadata.provider]
}

/**
 * A conta já tem senha? Sim se foi criada com e-mail e senha, ou se a
 * pessoa (que entrou pelo Google) criou uma senha depois, pelo app.
 */
export function hasPasswordLogin(user: User): boolean {
  return loginProviders(user).includes('email') || user.user_metadata.has_password === true
}

/** A conta está ligada a um login do Google. */
export function hasGoogleLogin(user: User): boolean {
  return loginProviders(user).includes('google')
}

type ChangePasswordInput = {
  email: string
  /** null = conta só do Google, que ainda não tem senha para conferir. */
  currentPassword: string | null
  newPassword: string
}

/** A senha atual digitada não confere (aparece embaixo do próprio campo). */
export class WrongPasswordError extends AppError {
  constructor() {
    super('A senha atual está incorreta.')
  }
}

/** Confere a senha numa conexão avulsa: certa ou errada, a sessão aberta no app não muda. */
async function verifyPassword(email: string, password: string) {
  const isolated = createIsolatedClient()
  const { error } = await isolated.auth.signInWithPassword({ email, password })
  if (error) throw isWrongCredentials(error) ? new WrongPasswordError() : error
  // Encerra só a sessão temporária. Se falhar, tudo bem: a troca de senha também a derruba.
  void isolated.auth.signOut({ scope: 'local' }).catch(() => undefined)
}

/**
 * Troca (ou cria) a senha da conta logada. O Supabase aceita trocar sem a
 * senha atual, então conferimos antes: protege de quem pegar o celular desbloqueado.
 */
export async function changePassword({ email, currentPassword, newPassword }: ChangePasswordInput) {
  if (currentPassword !== null) await verifyPassword(email, currentPassword)

  // has_password marca as contas do Google que criaram senha (para pedir a atual da próxima vez).
  const update = () => supabase.auth.updateUser({ password: newPassword, data: { has_password: true } })
  let { error } = await update()
  // "Secure password change" ligado no Supabase e login antigo: renova a sessão com a senha já conferida.
  if (error?.code === 'reauthentication_needed' && currentPassword !== null) {
    await signInWithEmail(email, currentPassword)
    ;({ error } = await update())
  }
  if (error) throw error
}

/**
 * Login com Google pelo ID Token do Google Identity Services: o Supabase
 * confere o token (e o nonce) e cria a sessão, sem sair do app.
 */
export async function signInWithGoogleIdToken(idToken: string, rawNonce: string) {
  const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: idToken, nonce: rawNonce })
  if (error) throw error
}

/** Login antigo com Google (redireciona para o Google e volta para `redirectPath`). Usado sem VITE_GOOGLE_CLIENT_ID. */
export async function signInWithGoogle(redirectPath = '/') {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${redirectPath}` },
  })
  if (error) throw error
}

export async function signOut() {
  // Antes de sair, este aparelho deixa de receber as notificações desta conta.
  await unregisterDeviceOnSignOut()
  // 'local': sai só deste aparelho (não derruba os outros da mesma conta) e
  // funciona até sem internet. O erro do pedido ao servidor não importa aqui: a
  // sessão já saiu do aparelho, e o AuthContext limpa o que era da conta.
  await supabase.auth.signOut({ scope: 'local' })
}
