/**
 * Telas carregadas sob demanda. Cada uma vira um arquivo JS separado, baixado
 * só na primeira visita: assim a abertura do app traz apenas o essencial
 * (Login e Home). O service worker do PWA guarda esses arquivos em cache,
 * então depois da primeira instalação elas abrem na hora, mesmo offline.
 */
export const loadDiaryPage = () => import('@/features/diary/DiaryPage')
export const loadRulesPage = () => import('@/features/rules/RulesPage')
export const loadProfilePage = () => import('@/features/profile/ProfilePage')
export const loadNewCheckInPage = () => import('@/features/checkin/NewCheckInPage')
export const loadHistoryPage = () => import('@/features/history/HistoryPage')
export const loadResultPage = () => import('@/features/result/ResultPage')
export const loadJoinChallengePage = () => import('@/features/lobby/JoinChallengePage')
export const loadLobbyPage = () => import('@/features/lobby/LobbyPage')
export const loadCreateChallengePage = () => import('@/features/setup/CreateChallengePage')
export const loadWaitingRoomPage = () => import('@/features/lobby/WaitingRoomPage')
export const loadResetPasswordPage = () => import('@/features/auth/ResetPasswordPage')
export const loadNotFoundPage = () => import('./NotFoundPage')
/** Aba Evolução do Diário (traz a biblioteca de gráficos, a parte mais pesada). */
export const loadEvolutionTab = () => import('@/features/diary/evolution/EvolutionTab')

/**
 * Pré-carrega as abas e o Novo Check-in em segundo plano (chamado pela
 * moldura das abas quando o navegador fica ocioso): ao tocar na aba, o
 * código já está pronto e a troca é instantânea.
 */
export function prefetchTabPages() {
  void Promise.all([loadDiaryPage(), loadRulesPage(), loadProfilePage(), loadNewCheckInPage()]).catch(() => {
    // Sem rede agora: a tela é baixada de novo quando a pessoa tocar nela.
  })
}
