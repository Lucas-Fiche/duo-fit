/**
 * Aviso de uma tela só ("Desafio cancelado...") mostrado no Lobby.
 * Fica no sessionStorage e não no state da navegação porque quem leva ao
 * Lobby é o guard (ao perceber que não há mais desafio), e esse
 * redirecionamento não carrega state nenhum.
 */
const KEY = 'duofit:lobby-notice'

export function setLobbyNotice(message: string) {
  sessionStorage.setItem(KEY, message)
}

export function readLobbyNotice(): string | null {
  return sessionStorage.getItem(KEY)
}

export function clearLobbyNotice() {
  sessionStorage.removeItem(KEY)
}
