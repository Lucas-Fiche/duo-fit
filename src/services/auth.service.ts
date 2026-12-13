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
