import { supabase } from '@/lib/supabase'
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

/** Senha mínima no cadastro e na troca de senha (igual à configurada no Supabase Auth). */
export const MIN_PASSWORD_LENGTH = 8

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

/** Login com Google (redireciona para o Google e volta para `redirectPath`). */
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
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
