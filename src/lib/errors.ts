import { AuthError, type PostgrestError } from '@supabase/supabase-js'

/** Violações de UNIQUE do schema traduzidas para mensagens amigáveis. */
const UNIQUE_MESSAGES: Record<string, string> = {
  check_ins_one_activity_per_day: 'Você já registrou essa atividade hoje.',
  check_ins_one_day_off_per_day: 'Você já usou uma carta de imunidade hoje.',
  nudges_challenge_id_from_user_local_date_key: 'Você já cutucou seu parceiro hoje.',
  reactions_pkey: 'Você já reagiu com esse emoji.',
}

/** Códigos de erro do Supabase Auth → PT-BR. */
const AUTH_MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  user_already_exists: 'Este e-mail já está cadastrado. Tente entrar.',
  email_exists: 'Este e-mail já está cadastrado. Tente entrar.',
  email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos antes de entrar.',
  weak_password: 'Senha fraca: use pelo menos 6 caracteres.',
  over_email_send_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
  validation_failed: 'Confira os dados informados.',
}

/**
 * Erro com mensagem já pronta para o usuário (lançado pelos nossos services,
 * ex.: falha no upload da foto).
 */
export class AppError extends Error {}

function isPostgrestError(error: unknown): error is PostgrestError {
  return typeof error === 'object' && error !== null && 'code' in error && 'details' in error
}

/**
 * Converte qualquer erro (Postgres, Auth, rede) numa mensagem em português
 * pronta para exibir na interface.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message

  if (error instanceof AuthError) {
    return (error.code && AUTH_MESSAGES[error.code]) || 'Não foi possível autenticar. Tente novamente.'
  }

  if (isPostgrestError(error)) {
    // P0001 = RAISE EXCEPTION dos nossos triggers/RPCs: a mensagem já está em PT-BR.
    if (error.code === 'P0001') return error.message
    if (error.code === '23505') {
      const constraint = Object.keys(UNIQUE_MESSAGES).find((name) => error.message.includes(name))
      return constraint ? UNIQUE_MESSAGES[constraint] : 'Esse registro já existe.'
    }
    if (error.code === '42501') return 'Você não tem permissão para fazer isso.'
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    return 'Sem conexão com a internet. Tente novamente.'
  }

  return 'Algo deu errado. Tente novamente.'
}
