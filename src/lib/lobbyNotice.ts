/**
 * Aviso de uma tela só ("Desafio cancelado...") mostrado no Lobby. Fica numa
 * variável, e não no state da navegação, porque quem leva ao Lobby é o guard
 * (ao perceber que não há mais desafio), e esse redirecionamento não carrega
 * state nenhum. A troca de tela não recarrega o app, então a memória basta.
 */
let notice: string | null = null

export function setLobbyNotice(message: string) {
  notice = message
}

export function readLobbyNotice(): string | null {
  return notice
}

export function clearLobbyNotice() {
  notice = null
}
