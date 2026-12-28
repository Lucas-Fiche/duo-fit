/**
 * Regras e mensagens dos formulários de conta (login, cadastro, senha).
 * Ficam num lugar só para o app inteiro falar a mesma coisa.
 */

/**
 * Senha mínima no cadastro, na redefinição e na troca de senha. Tem que ser
 * igual ao "Minimum password length" do Supabase Auth (README, passo 5).
 */
export const MIN_PASSWORD_LENGTH = 8

// Simples de propósito: algo@algo.dominio. Quem confirma de verdade é o e-mail de confirmação.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const SAME_PASSWORD_MESSAGE = 'A nova senha precisa ser diferente da atual.'

export const PASSWORD_HINT = `Use pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`

export function emailError(email: string): string | undefined {
  const value = email.trim()
  if (!value) return 'Informe seu e-mail.'
  if (!EMAIL_PATTERN.test(value)) return 'Digite um e-mail válido.'
  return undefined
}

/** Senha para entrar: só não pode estar vazia (a conta pode ser antiga, de antes do mínimo atual). */
export function currentPasswordError(password: string): string | undefined {
  return password ? undefined : 'Informe sua senha.'
}

/** Senha nova (cadastro, redefinição, troca): precisa do mínimo. */
export function newPasswordError(password: string): string | undefined {
  if (!password) return 'Crie uma senha.'
  if (password.length < MIN_PASSWORD_LENGTH) return `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`
  return undefined
}

export function confirmationError(password: string, confirmation: string): string | undefined {
  if (!confirmation) return 'Repita a senha nova.'
  if (confirmation !== password) return 'As duas senhas não são iguais.'
  return undefined
}
