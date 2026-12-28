# DuoFit — guia rápido para agentes

PWA mobile-first de desafio fitness para casais, em duas modalidades: **Duelo no Casal** (placar competitivo individual +
Meta Cooperativa) e **Duelo entre Casais** (2 × 2, maior soma vence; criação só em dev, `COUPLES_DUEL_ENABLED`), com
check-ins com foto, hábitos diários (Água, Dieta), conquistas, feed e push. **Toda a interface é em PT-BR.**

## Stack real

- React 19 + TypeScript (strict) + Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`, tokens em `src/index.css`).
- react-router 8 (rotas lazy), TanStack Query 5 com cache persistido em `localStorage`.
- Supabase (Auth, Postgres com RLS, Storage, Realtime, Edge Function `send-push`).
- recharts 3 (gráficos), lucide-react (ícones), browser-image-compression (fotos em Web Worker).
- vite-plugin-pwa (`injectManifest`, service worker próprio em `src/sw.ts`), deploy na Vercel (`vercel.json`).
- Node >= 22.12. **Não há framework de testes**: a validação é typecheck + lint + build + QA manual.

## Comandos

```bash
npm install
npm run dev        # Vite em modo dev
npm run build      # tsc -b && vite build (typecheck + bundle + service worker)
npm run lint       # oxlint (.oxlintrc.json)
npm run preview    # serve o build local
```

Variáveis (veja `.env.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`,
`VITE_VAPID_PUBLIC_KEY` (alias `VT_VAPID_PUBLIC_KEY` na Vercel), `VITE_GOOGLE_CLIENT_ID`.
`VITE_APP_ENV` (`development` no Preview/dev). Só em dev: `VITE_ENABLE_DEV_LOGIN` e `VITE_DEV_SUPABASE_URL` (contas de teste no login). Só chaves **públicas** com prefixo `VITE_*`.
Migrations em `supabase/migrations/` são aplicadas pela Supabase CLI (`npm run db:*`), primeiro em dev.

## Mapa da arquitetura

| Pasta | O que tem |
|---|---|
| `src/app/` | `router.tsx`, guards (`RequireAuth`, `PublicOnly`, `ChallengeGate`), layout raiz, 404 |
| `src/features/<tela>/` | telas e componentes por funcionalidade (home, checkin, diary, setup, lobby, profile, onboarding…) |
| `src/components/ui/` | kit base (Button, Card, Sheet, TextField, ProgressBar, SegmentedControl…) |
| `src/components/{brand,layout,challenge,coop,duel,reward}/` | marca/mascotes, AppShell + navegação, troca de desafio, imagem do prêmio, peças da Meta Cooperativa e do Duelo entre Casais |
| `src/hooks/` | hooks de dados (React Query) e de UI |
| `src/services/` | **única camada que fala com o Supabase** (`*.service.ts`) |
| `src/lib/` | regras puras e utilitários (datas, timing, standings, coopGoal, formValidation, pwaInstall…) |
| `src/constants/` | catálogo de atividades, água, conquistas, cores de gráfico |
| `src/contexts/` | `AuthContext`, `ChallengeContext` |
| `src/assets/` | **todas as imagens WebP** (mascots, brand, achievements, onboarding, rewards) e as fontes (`fonts/`) |
| `public/` | só favicon e ícones do PWA |
| `supabase/` | migrations, Edge Function `send-push`, seeds de teste |

Fluxo de rotas: `/login` → `ChallengeGate` decide entre `/lobby` (sem desafio), `/sala-de-espera`
(aguardando parceiro) e o AppShell (`/`, `/diario`, `/regras`, `/perfil`) + `/check-in`.
Não existe rota `/admin`.

Cada pessoa pode ter **até um desafio de cada modalidade** ao mesmo tempo. `useChallenge()` devolve o que está na tela e `other`
(o outro, ou nulo); ações que valem nos dois recarregam o cache dos dois (`docs/decisions/0008-dois-desafios-ao-mesmo-tempo.md`).

## Travas obrigatórias

1. **Nomenclatura:** na UI o placar individual é **"modo competitivo"** / **"Placar Competitivo"** e o prêmio,
   **"Prêmio do Vencedor"** (entre casais, **"Placar do Duelo"** e **"Prêmio do Duelo"**). Nunca escreva "X1" em texto visível (o termo só sobrevive em nomes internos de código/banco).
2. **Gráficos:** sempre recharts. Barras verticais usam `GlossyBar` (`src/features/diary/evolution/GlossyBar.tsx`)
   via `shape`. Barras horizontais da Home usam a trilha + `ProgressGloss`. Não troque de biblioteca.
3. **Privacidade:** `weight_kg` só o próprio usuário vê; `user_settings.onboarding_completed` é só do dono;
   e-mails nunca aparecem para o parceiro nem no preview de convite; fotos de check-in e de perfil ficam em
   buckets privados com URL assinada. Não crie consulta, RPC ou tela que exponha isso ao parceiro
   (nem o peso, a data da pesagem ou a semana ignorada no botão roxo da Home). No Duelo entre Casais, litros de água,
   motivo do Day Off e conquistas são **só do casal**: leia litros e motivo de `check_in_details`, nunca de `check_ins`.
   **O parceiro é quem tem o mesmo `team_id`**, nunca "o outro membro": use `partner`/`duel` (`ChallengeContext`) e, no banco, `private.partner_of`.
4. **Senha:** mínimo único em `MIN_PASSWORD_LENGTH` (`src/lib/formValidation.ts`, hoje 8). Nunca repita o número.
5. **Instalação PWA:** o Safari só é citado quando `isIos` (`src/lib/device.ts`) é verdadeiro.
6. **Design System:** títulos em Nunito, corpo em DM Sans; cards táteis (`cardClasses`, borda 2px + base 4px);
   modais com altura em `dvh` e `safe-area`; foco visível via `:focus-visible` global; sem emojis do sistema em
   botões e badges (use ícones lucide). Detalhes em `docs/design-system.md`.
7. **Segurança:** nunca `service_role`, senha do banco, VAPID privada, segredo do webhook ou client secret do
   Google no front, em `.env*` versionado, em código ou no chat. O repositório é **público**. Nova origem externa
   exige atualizar a CSP do `vercel.json`; nova chave de `localStorage` da conta entra em `src/lib/accountStorage.ts`.
8. **Qualidade por commit:** rode `npm run build` (inclui `tsc -b`) e `npm run lint` antes de commitar, e atualize
   os arquivos de `docs/` afetados **no mesmo commit** da mudança de código.

## Convenções

- Componentes pequenos; comentários curtos em PT-BR só onde a lógica é complexa.
- Imports com alias `@/` → `src/`. `cn()` (`src/lib/cn.ts`) concatena classes, **sem** tailwind-merge.
- Erros do Supabase viram mensagens PT-BR em `src/lib/errors.ts`; consulta sem dados que falhou usa `<QueryError>` (com "Tentar de novo").
- Números, pontos e plurais: `src/lib/format.ts` (`formatGain` = "+2 pts", `formatPoints` = "2 pts"). Nome do placar por modalidade: `CHALLENGE_MODES[mode].scoreboard`. `localStorage`: sempre por `src/lib/storage.ts` (nunca derruba a tela).
  Folha aberta pela URL (`?livro=1`): `useUrlFlag`. Desafio acabou: `hasEnded` (`src/lib/challengeTiming.ts`).
- Datas do desafio sempre no fuso do desafio (`todayIn`, `src/lib/dates.ts`); nunca `new Date()` cru para "hoje".
- Novas imagens: WebP em `src/assets/`, com `width`, `height` e `decoding="async"`.
- Mudança de schema = nova migration datada em `supabase/migrations/` + `src/lib/database.types.ts` + README.
- Avisos rápidos de sucesso usam `showToast()` (`src/lib/toast.ts`, desenhado no topo pelo `ToastHost`); ações destrutivas
  ficam num menu "⋮" e pedem confirmação em `Sheet`.

## Ambientes e branches

- **`develop`** = desenvolvimento (Preview da Vercel, projeto Supabase *DuoFit Dev*, `VITE_APP_ENV=development`).
  **`main`** = produção. Todo trabalho vai para a `develop` (ou branch que parte dela). **Nunca** faça push ou merge
  na `main` sem pedido explícito do dono: produção só muda pelo merge aprovado por ele.
- Migrations: aplicadas pela Supabase CLI (`npm run db:push` age no projeto vinculado, o dev; produção só com
  o comando completo `npx -y supabase@3.8.0 db push --remote=<ref>`, feito pelo dono). Na CLI 3, sem `--remote`
  os comandos de banco miram um stack local (Docker). Nunca rode a CLI contra produção nem `config push`/`db reset --linked`.
- Em dev o app mostra a etiqueta "DEV" e instala como "DuoFit Dev" (`EnvBadge`, `vite.config.ts`, ícones em
  `public/icons/dev/`). Guia completo: `docs/ambientes.md`.

## Versão e changelog

- A versão vem **só** de `package.json` (`version`, SemVer) e chega ao app como `APP_VERSION`
  (`__APP_VERSION__` no `define` do `vite.config.ts`, reexportado em `src/constants/changelog.ts`).
  Perfil → "Versões e novidades" mostra o selo e abre o histórico.
- Para lançar uma versão: (1) suba `version` no `package.json` (correção → 1.0.1, novidade → 1.1.0, quebra → 2.0.0),
  rodando `npm version <x.y.z> --no-git-tag-version` para manter o `package-lock.json` igual;
  (2) adicione um bloco **no topo** de `CHANGELOG` em `src/constants/changelog.ts` com `version` igual,
  `date` em ISO local (`'AAAA-MM-DD'`, exibida como DD/MM/AAAA por `formatChangelogDate`), `title` e `changes` (`kind`: `'Novidade' | 'Melhoria' | 'Correção'`, texto curto em PT-BR
  e voltado ao usuário, sem termos técnicos nem "X1"). O indicador "Atual" e os grupos são automáticos.

## Documentação (`docs/`)

| Arquivo | Leia quando |
|---|---|
| `docs/domain-rules.md` | mexer em pontuação, metas, check-in, água, datas, convites, onboarding, conquistas |
| `docs/regras-de-negocio.md` | precisar do detalhe completo de uma regra (documento longo, fonte histórica) |
| `docs/security.md` | tocar em auth, RLS, Storage, RPCs, cache local, variáveis de ambiente |
| `docs/design-system.md` | criar/alterar UI, cores, gráficos, modais, imagens ou textos |
| `docs/qa-checklist.md` | antes de cada release ou ao validar uma mudança visual/fluxo |
| `docs/decisions/` | entender por que algo é assim (ADRs) ou registrar uma decisão nova |
| `docs/stitch/` | referências visuais originais (parte do conteúdo está desatualizada) |
| `docs/ambientes.md` | dev × produção, painéis da Vercel/Supabase/Google, Supabase CLI, fluxo de release |
| `README.md` | setup do Supabase, ordem das migrations, configuração do push e da Vercel |

Em caso de conflito, **o código atual prevalece**: corrija o documento no mesmo commit.
