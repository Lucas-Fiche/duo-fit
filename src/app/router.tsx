import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { LoginPage } from '@/features/auth/LoginPage'
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage'
import { NewCheckInPage } from '@/features/checkin/NewCheckInPage'
import { DiaryPage } from '@/features/diary/DiaryPage'
import { HistoryPage } from '@/features/history/HistoryPage'
import { HomePage } from '@/features/home/HomePage'
import { JoinChallengePage } from '@/features/lobby/JoinChallengePage'
import { LobbyPage } from '@/features/lobby/LobbyPage'
import { WaitingRoomPage } from '@/features/lobby/WaitingRoomPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { ResultPage } from '@/features/result/ResultPage'
import { RulesPage } from '@/features/rules/RulesPage'
import { CreateChallengePage } from '@/features/setup/CreateChallengePage'
import { ChallengeGate, PublicOnly, RequireAuth } from './guards'
import { NotFoundPage } from './NotFoundPage'
import { RootLayout } from './RootLayout'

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
 *   ├─ ChallengeGate "none"     → /lobby, /desafio/novo
 *   ├─ ChallengeGate "waiting"  → /sala-de-espera
 *   └─ ChallengeGate "active"   → abas (/, /diario, /regras, /perfil) e /check-in
 *   *                           → "Página não encontrada" (logado ou não)
 */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <PublicOnly />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
      // Link de "Esqueci minha senha": chega já com a sessão de recuperação.
      { path: '/redefinir-senha', element: <ResetPasswordPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: '/historico', element: <HistoryPage /> },
          { path: '/resultado/:challengeId', element: <ResultPage /> },
          // Fora do ChallengeGate: a própria tela explica se não dá para entrar.
          // O "*" aceita até código com "/" no meio, para mostrar "Código inválido".
          { path: '/convite/*', element: <JoinChallengePage /> },
          {
            element: <ChallengeGate phase="none" />,
            children: [
              { path: '/lobby', element: <LobbyPage /> },
              { path: '/desafio/novo', element: <CreateChallengePage /> },
            ],
          },
          {
            element: <ChallengeGate phase="waiting" />,
            children: [{ path: '/sala-de-espera', element: <WaitingRoomPage /> }],
          },
          {
            element: <ChallengeGate phase="active" />,
            children: [
              {
                element: <AppShell />,
                children: [
                  { path: '/', element: <HomePage /> },
                  { path: '/diario', element: <DiaryPage /> },
                  { path: '/regras', element: <RulesPage /> },
                  { path: '/perfil', element: <ProfilePage /> },
                ],
              },
              { path: '/check-in', element: <NewCheckInPage /> },
            ],
          },
        ],
      },
      // Endereço que não existe: explica em vez de redirecionar em silêncio.
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
