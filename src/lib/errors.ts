import { AuthError, type PostgrestError } from '@supabase/supabase-js'
import { MIN_PASSWORD_LENGTH, SAME_PASSWORD_MESSAGE } from './formValidation'

/** Violações de UNIQUE do schema traduzidas para mensagens amigáveis. */
const UNIQUE_MESSAGES: Record<string, string> = {
  check_ins_one_modality_per_day: 'Você já registrou essa modalidade hoje.',
  activities_one_category_per_challenge: 'Cada categoria só pode aparecer uma vez no desafio.',
  check_ins_one_day_off_per_day: 'Você já usou um Day Off hoje.',
  nudges_challenge_id_from_user_local_date_key: 'Você já mandou uma cutucada hoje.',
  reactions_pkey: 'Você já reagiu com esse emoji.',
  activities_one_water_per_challenge: 'O desafio só pode ter uma Meta de Água (ícone gota).',
}

/** Violações de CHECK que o front já evita, mas que podem vir de dados antigos. */
const CHECK_MESSAGES: Record<string, string> = {
  activities_points_range: 'Cada atividade deve valer de 0,5 a 100 pontos.',
  activities_points_check: 'Cada atividade deve valer de 0,5 a 100 pontos.',
  check_ins_caption_check: 'A legenda pode ter no máximo 280 caracteres.',
  challenges_coop_goal_pts_check: 'A meta do casal precisa ser maior que zero.',
  challenges_together_bonus_range: 'O bônus de Treino Junto pode ser de no máximo 100 pontos.',
}

/** Códigos de erro do Supabase Auth → PT-BR. */
const AUTH_MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  user_already_exists: 'Este e-mail já está cadastrado. Tente entrar.',
  email_exists: 'Este e-mail já está cadastrado. Tente entrar.',
  email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos antes de entrar.',
  weak_password: `Senha fraca: use pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
  same_password: SAME_PASSWORD_MESSAGE,
  reauthentication_needed: 'Por segurança, saia da conta e entre de novo antes de trocar a senha.',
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

/** O Supabase recusou o e-mail ou a senha (e não outro problema, como falta de internet). */
export function isWrongCredentials(error: unknown): boolean {
  return error instanceof AuthError && error.code === 'invalid_credentials'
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
    if (error.code === '23514') {
      const constraint = Object.keys(CHECK_MESSAGES).find((name) => error.message.includes(name))
      return constraint ? CHECK_MESSAGES[constraint] : 'Algum valor está fora do permitido. Confira os dados.'
    }
    if (error.code === '42501') return 'Você não tem permissão para fazer isso.'
    // Função do banco que ainda não existe (migration não aplicada no Supabase).
    if (error.code === 'PGRST202') return 'Este recurso ainda está sendo preparado. Tente de novo mais tarde.'
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    return 'Sem conexão com a internet. Tente novamente.'
  }

  return 'Algo deu errado. Tente novamente.'
}
