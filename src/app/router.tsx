import { createBrowserRouter } from 'react-router'
import { SplashScreen } from '@/components/brand/SplashScreen'
import { AppShell } from '@/components/layout/AppShell'
import { LoginPage } from '@/features/auth/LoginPage'
import { HomePage } from '@/features/home/HomePage'
import { RESET_PASSWORD_PATH } from '@/services/auth.service'
import { ChallengeGate, PublicOnly, RequireAuth } from './guards'
import * as pages from './lazyPages'
import { RootLayout } from './RootLayout'
import { RouteErrorPage } from './RouteErrorPage'

/**
 * Mapa de rotas. Os "guards" são rotas sem path que decidem se o usuário
 * pode ver as filhas ou deve ser redirecionado. Tudo fica dentro do
 * RootLayout, que cuida da posição da rolagem entre as telas:
 *
 *   /login                      → só para quem NÃO está logado
 *   /redefinir-senha            → destino do link de "Esqueci minha senha"
 *   RequireAuth
 *   ├─ /historico               → em qualquer fase (desafios encerrados)
 *   ├─ /resultado/:challengeId  → tela de fim de um desafio encerrado
 *   ├─ /convite/*               → em qualquer fase (explica se não dá para entrar)
 *   ├─ ChallengeGate "none"     → /lobby, /desafio/novo (enquanto faltar um dos dois tipos de desafio)
 *   ├─ ChallengeGate "waiting"  → /sala-de-espera
 *   └─ ChallengeGate "active"   → abas (/, /diario, /regras, /perfil) e /check-in
 *   *                           → "Página não encontrada" (logado ou não)
 *
 * Login e Home (as telas de entrada) vêm no pacote principal; as demais são
 * baixadas sob demanda pelo "lazy" (ver lazyPages.ts). Ao navegar, a tela
 * atual continua visível até a próxima estar pronta.
 */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    // Erro inesperado em qualquer tela: mensagem amigável + "Recarregar".
    errorElement: <RouteErrorPage />,
    // Abertura direto numa tela sob demanda (ex.: link do Histórico).
    hydrateFallbackElement: <SplashScreen />,
    children: [
      {
        element: <PublicOnly />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
      // Link de "Esqueci minha senha": chega já com a sessão de recuperação.
      {
        path: RESET_PASSWORD_PATH,
        lazy: async () => ({ Component: (await pages.loadResetPasswordPage()).ResetPasswordPage }),
      },
      {
        element: <RequireAuth />,
        children: [
          { path: '/historico', lazy: async () => ({ Component: (await pages.loadHistoryPage()).HistoryPage }) },
          {
            path: '/resultado/:challengeId',
            lazy: async () => ({ Component: (await pages.loadResultPage()).ResultPage }),
          },
          // Fora do ChallengeGate: a própria tela explica se não dá para entrar.
          // O "*" aceita até código com "/" no meio, para mostrar "Código inválido".
          {
            path: '/convite/*',
            lazy: async () => ({ Component: (await pages.loadJoinChallengePage()).JoinChallengePage }),
          },
          {
            element: <ChallengeGate phase="none" />,
            children: [
              { path: '/lobby', lazy: async () => ({ Component: (await pages.loadLobbyPage()).LobbyPage }) },
              {
                path: '/desafio/novo',
                lazy: async () => ({ Component: (await pages.loadCreateChallengePage()).CreateChallengePage }),
              },
            ],
          },
          {
            element: <ChallengeGate phase="waiting" />,
            children: [
              {
                path: '/sala-de-espera',
                lazy: async () => ({ Component: (await pages.loadWaitingRoomPage()).WaitingRoomPage }),
              },
            ],
          },
          {
            element: <ChallengeGate phase="active" />,
            children: [
              {
                element: <AppShell />,
                children: [
                  { path: '/', element: <HomePage /> },
                  { path: '/diario', lazy: async () => ({ Component: (await pages.loadDiaryPage()).DiaryPage }) },
                  { path: '/regras', lazy: async () => ({ Component: (await pages.loadRulesPage()).RulesPage }) },
                  { path: '/perfil', lazy: async () => ({ Component: (await pages.loadProfilePage()).ProfilePage }) },
                ],
              },
              {
                path: '/check-in',
                lazy: async () => ({ Component: (await pages.loadNewCheckInPage()).NewCheckInPage }),
              },
            ],
          },
        ],
      },
      // Endereço que não existe: explica em vez de redirecionar em silêncio.
      { path: '*', lazy: async () => ({ Component: (await pages.loadNotFoundPage()).NotFoundPage }) },
    ],
  },
])
