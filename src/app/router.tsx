import { createBrowserRouter, Navigate } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { LoginPage } from '@/features/auth/LoginPage'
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
import { RootLayout } from './RootLayout'

/**
 * Mapa de rotas. Os "guards" são rotas sem path que decidem se o usuário
 * pode ver as filhas ou deve ser redirecionado. Tudo fica dentro do
 * RootLayout, que cuida da posição da rolagem entre as telas:
 *
 *   /login                      → só para quem NÃO está logado
 *   RequireAuth
 *   ├─ /historico               → em qualquer fase (desafios encerrados)
 *   ├─ /resultado/:challengeId  → tela de fim de um desafio encerrado
 *   ├─ ChallengeGate "none"     → /lobby, /desafio/novo, /convite/:code
 *   ├─ ChallengeGate "waiting"  → /sala-de-espera
 *   └─ ChallengeGate "active"   → abas (/, /diario, /regras, /perfil) e /check-in
 */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <PublicOnly />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
      {
        element: <RequireAuth />,
        children: [
          { path: '/historico', element: <HistoryPage /> },
          { path: '/resultado/:challengeId', element: <ResultPage /> },
          {
            element: <ChallengeGate phase="none" />,
            children: [
              { path: '/lobby', element: <LobbyPage /> },
              { path: '/desafio/novo', element: <CreateChallengePage /> },
              { path: '/convite/:code', element: <JoinChallengePage /> },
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
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
