/** Tamanhos aceitos: o banco gera 6 hoje (generate_invite_code); 8 fica pronto para quando ele aumentar. */
const INVITE_CODE_MIN = 6
export const INVITE_CODE_MAX = 8
const INVITE_CODE_PATTERN = new RegExp(`^[A-Z0-9]{${INVITE_CODE_MIN},${INVITE_CODE_MAX}}$`)

/**
 * Ajuste leve do que a pessoa digitou: "#abc123 " → "ABC123". Só tira o "#"
 * do começo, os espaços das pontas e põe em maiúsculas. Nada do meio é
 * apagado, para que um caractere errado vire aviso e não suma em silêncio.
 */
export function normalizeInviteCode(code: string): string {
  return code.trim().replace(/^#/, '').toUpperCase()
}

/** Código no formato gerado pelo banco: de 6 a 8 letras ou números. */
export function isValidInviteCode(code: string): boolean {
  return INVITE_CODE_PATTERN.test(normalizeInviteCode(code))
}

/** Se o texto colado for um link de convite (".../convite/FIT24K"), devolve o código dele. */
export function extractCodeFromInviteLink(text: string): string | null {
  const match = text.trim().match(/\/convite\/([^?#\s]+)/i)
  if (!match) return null
  try {
    return normalizeInviteCode(decodeURIComponent(match[1]))
  } catch {
    return normalizeInviteCode(match[1]) // "%" solto no link: usa como veio
  }
}

/** Link que a pessoa convidada abre para entrar no desafio. */
export function buildInviteLink(code: string): string {
  return `${window.location.origin}/convite/${code}`
}
