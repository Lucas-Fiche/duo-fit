import { isValidInviteCode, normalizeInviteCode } from '@/lib/inviteCode'
import type { InviteStatus } from '@/services/invites.service'

const INVITE_PREFIX = '/convite/'

/** O caminho guardado vem codificado (ex.: "%21" no lugar de "!"). */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** Código do link de convite que trouxe a pessoa ao login (null = não veio de convite). */
export function inviteCodeFromPath(path: string): string | null {
  return path.startsWith(INVITE_PREFIX) ? normalizeInviteCode(safeDecode(path.slice(INVITE_PREFIX.length))) : null
}

/**
 * Para onde ir depois de entrar. Convite que ainda vale: volta para ele.
 * Convite inválido (formato errado, cheio, cancelado, encerrado): vai para
 * o início. O aviso já apareceu no login; reabrir a tela do convite deixava
 * o erro "preso" depois de entrar, até a pessoa tocar em "Ir para o início".
 */
export function postLoginPath(from: string, status: InviteStatus | undefined): string {
  const code = inviteCodeFromPath(from)
  if (code === null) return from
  if (!isValidInviteCode(code) || (status && status !== 'open')) return '/'
  return from
}
