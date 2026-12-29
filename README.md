# DuoFit

PWA mobile-first de desafio fitness para **casais**: um contra o outro (placar competitivo + meta cooperativa)
ou casal contra casal (Duelo entre Casais), com diário de treinos com fotos, Days Off e evolução de peso.

> Regras de negócio detalhadas: [`docs/regras-de-negocio.md`](docs/regras-de-negocio.md)
> Referência visual (Stitch): [`docs/stitch/`](docs/stitch/). Os HTMLs são de uma versão antiga e
> ainda citam “VAR”; vale o que está nas regras de negócio.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Front-end | React 19 + Vite + TypeScript |
| Estilo | Tailwind CSS v4 (tokens do design system em `src/index.css`); fontes Nunito (títulos, números, botões) e DM Sans (texto) |
| Rotas | React Router |
| Dados/cache | TanStack Query |
| Back-end | Supabase (Postgres, Auth, Storage, Realtime) |
| PWA | vite-plugin-pwa |
| Outros | lucide-react (ícones), recharts (gráficos), browser-image-compression |

## Ambientes

O app tem **desenvolvimento** (branch `develop`, projeto Supabase *DuoFit Dev*, etiqueta "DEV") e
**produção** (branch `main`, projeto Supabase atual). Produção só muda pelo merge na `main`.
Configuração dos painéis, uso da Supabase CLI e fluxo de release: [`docs/ambientes.md`](docs/ambientes.md).

## Como rodar

### 1. Criar o projeto no Supabase

1. Crie um projeto em [supabase.com](https://supabase.com):
   - **Region:** South America (São Paulo).
   - **Enable Data API:** marcado.
   - **Grant API access to new tables automatically:** desmarcado (a migration dá as permissões
     explícitas, seção 7 do SQL).
   - **Enable RLS on new tables automatically:** marcado.
   - Guarde a senha do banco num gerenciador de senhas (a CLI pede; o app não usa).
2. Rode as migrations de `supabase/migrations/`, **em ordem** (o nome começa pela data):
   1. `20261213000000_init.sql` (schema completo)
   2. `20261214000000_avatars_select.sql` (permite apagar a foto de perfil antiga)
   3. `20261215000000_push_notifications.sql` (notificações push; veja a seção própria)
   4. `20261216000000_challenge_result.sql` (tela de fim do desafio e o push “O desafio acabou!”)
   5. `20261217000000_together_consistency.sql` (Treino Junto igual para os dois; issue #2)
   6. `20261218000000_effort_only_workouts.sql` (nível de esforço só em treinos; issue #3)
   7. `20261219000000_day_off_messages.sql` (mensagens de erro com o nome Day Off)
   8. `20261220000000_cancel_challenge_and_reaction_push.sql` (cancelar desafio em andamento e push de reações)
   9. `20261221000000_security_hardening.sql` (convite limitado a 2 pessoas, status do convite, CHECKs de pontos,
      RLS das reações e limites do Storage)
   10. `20261222000000_achievements.sql` (Livro de Conquistas: função `get_achievements`, calculada a partir
       do histórico, sem tabela nova)
   11. `20261223000000_water_goal.sql` (Meta de Água: meta pela pesagem semanal na função interna
       `water_goal_ml`, `activities.is_water`, `check_ins.water_ml`, regra dos 100% e água sem foto no
       trigger do check-in; também remove `private_profiles` e `profiles.water_goal_ml` de uma versão anterior)
   12. `20261224000000_one_water_and_day_index.sql` (no máximo uma Meta de Água por desafio e índice de
       check-ins por desafio + dia)
   13. `20261225000000_activity_categories.sql` (Categorias de treino: `activities.category_key`,
       `check_ins.modality_name` e `competitive_points`, X1 1x por categoria por dia, 1x por modalidade,
       Treino Junto por modalidade, placar com `coop_points` e Polivalente por modalidade)
   14. `20261226000000_together_counts_for_both.sql` (treino junto vale para os dois: o banco cria o
       check-in do parceiro, `check_ins.source_check_in_id`, e o push avisa que contou para ele)
   15. `20261227000000_user_settings.sql` (tutorial de primeiro acesso: tabela `user_settings` com
       `onboarding_completed`, que só o dono lê; contas já existentes entram como "tutorial visto")
   16. `20261228000000_invite_preview_details.sql` (prévia do convite com meta cooperativa e prêmios;
       devolve só metadados do desafio e o primeiro nome de quem criou)
   17. `20261229000000_private_avatars_and_invite_preview.sql` (bucket `avatars` vira privado: a foto de
       perfil só abre para a própria pessoa e o parceiro, por link temporário; a prévia do convite só
       responde com o convite aberto)
   18. `20261230000000_delete_own_check_in.sql` (remover o próprio check-in de atividade com o desafio em
       andamento, pela RPC `delete_check_in`: ajusta placar, Treino em Casal e Day Off; o DELETE direto
       continua bloqueado)
   19. `20261231000000_couples_duel.sql` (Duelo entre Casais, parte 1: `challenges.mode`, equipes em
       `challenge_teams`, código de cada casal em `team_invites`, criação, convites, sair e cancelar com o
       sim dos dois casais; os desafios existentes viram `couple` e não mudam)
   20. `20261231010000_couples_duel_rules.sql` (Duelo entre Casais, parte 2: `check_in_details` com o que
       só o casal vê, placar por casal em `get_team_scoreboard`, cutucada, Treino em Casal e avisos só com o par)
   21. `20261231020000_more_team_mascots.sql` (Duelo entre Casais: aceita onças-pintadas e ariranhas como mascotes)
   22. `20261231030000_two_challenges.sql` (um desafio de cada modalidade ao mesmo tempo: check-in e Day Off
       nos dois com `publish_check_in_twice`, remoção nos dois, peso compartilhado e avisos que abrem o desafio certo)
   23. `20261231040000_security_checks.sql` (conferências de segurança: dono e foto do check-in, fotos só enquanto
       estão em uso, cutucadas e avisos só com o desafio em andamento, origem da foto de perfil e serviço de push)
   24. `20261231050000_more_achievements.sql` (Livro de Conquistas com 27: `get_achievements` nova, duelos concluídos do
       casal em `get_couple_duels` e dia/hora do desafio em `local_moment`. Nada é gravado: o histórico já conta)
   25. `20261231060000_achievement_rules.sql` (De Volta ao Jogo e novas regras de Estreia na Arena, Virada Épica e No Limite)
   26. `20261231070000_permanent_achievements.sql` (conquistas para sempre: tabela `user_achievements`, contador de repetições,
       Livro em `get_achievement_book` e histórico de todos já gravado)
   27. `20261231080000_brazilian_mascots.sql` (Duelo entre Casais: aceita araras-canindé, tucanos e veados-campeiros;
       as chaves antigas continuam valendo)
   - **Pela CLI (padrão do projeto):** `npm run db:login`, `npm run db:link -- --project-ref <ref>` e
     `npm run db:push`. A CLI guarda no banco quais migrations já rodaram e aplica só as que faltam.
     Passo a passo e comandos de produção em [`docs/ambientes.md`](docs/ambientes.md) (seção F).
   - **Pelo SQL Editor** (só em emergência): cole cada arquivo, em ordem. Depois registre na CLI com
     `npx -y supabase@3.8.0 migration repair --status applied <versão> --remote=<ref>`, senão ela tenta aplicar de novo.
3. **Authentication → URL Configuration:**
   - *Site URL:* `http://localhost:5173` (troque pela URL de produção depois).
   - *Redirect URLs:* adicione `http://localhost:5173/**` (e a URL de produção com `/**`). O `/**` cobre também
     o link de “Esqueci minha senha”, que abre `/redefinir-senha`.
4. **Login com Google (opcional):**
   - No Google Cloud Console, crie um *OAuth Client ID* do tipo “Web application”.
   - Em *Authorized redirect URIs*, use a URL de callback mostrada em
     **Supabase → Authentication → Sign In / Providers → Google**.
   - Cole o Client ID e o Client Secret nesse mesmo provedor do Supabase e ative-o.
   - **Login sem mostrar o endereço do Supabase (recomendado):** o app usa o botão oficial do Google
     (Google Identity Services) e entrega o ID Token ao Supabase (`signInWithIdToken`, com nonce).
     - Google Cloud → *Credenciais* → seu cliente Web → **Origens JavaScript autorizadas**: adicione
       `http://localhost`, `http://localhost:5173` e o endereço de produção (ex.: `https://duo-fit-tan.vercel.app`).
     - Supabase → *Sign In / Providers → Google* → **Client IDs**: o mesmo Client ID (se já estiver no campo
       principal, nada a fazer). Deixe **Skip nonce checks** desligado.
     - `.env.local` e Vercel: `VITE_GOOGLE_CLIENT_ID=<client id>.apps.googleusercontent.com` (público, não é segredo).
     - Sem essa variável, o botão continua com o login antigo por redirecionamento.
5. **Senha mínima:** em *Authentication → Sign In / Providers → Email*, defina *Minimum password length* como **8**
   (o app já pede 8 no cadastro; assim o servidor também garante).
6. **Confirmação de e-mail:** por padrão o Supabase exige confirmar o e-mail no cadastro.
   Para testar mais rápido, desative em *Authentication → Sign In / Providers → Email → Confirm email*.

### 2. Configurar e iniciar o app

```bash
cp .env.example .env.local
```

Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API Keys).

```bash
npm install
```

```bash
npm run dev
```

Para testar o fluxo do casal, use duas janelas (uma anônima) com contas diferentes.

### Contas de teste

Para não precisar de e-mails reais, rode no SQL Editor do Supabase:

- [`supabase/seed/contas-teste.sql`](supabase/seed/contas-teste.sql): cria `lucas.teste`, `ana.teste`,
  `bruno.teste` e `carla.teste` (`@example.com`), já confirmadas. No ambiente de dev, a tela de login pode ter um
  botão para entrar em cada uma (`docs/ambientes.md`, passo C.3). **Troque a senha na linha marcada antes de rodar.** O repositório
  é público, então não grave a senha no arquivo.
- [`supabase/seed/resetar-dados-teste.sql`](supabase/seed/resetar-dados-teste.sql): apaga os desafios dessas
  contas para refazer o fluxo do zero. No final dele há o comando (comentado) para apagar as contas antes de
  publicar o app.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos + build de produção (gera o service worker) |
| `npm run preview` | Serve o build (use para testar a instalação do PWA) |
| `npm run lint` | Lint com oxlint |
| `npm run db:status` / `db:push` | Migrations no projeto vinculado (dev); produção só com o comando completo (veja `docs/ambientes.md`) |
| `npm run db:login` / `db:link` / `db:new` | Supabase CLI (versão fixa 3.8.0, veja `docs/ambientes.md`) |
| `npm run functions:deploy` | Publica a Edge Function `send-push` no projeto vinculado (dev) |

### Tipos do banco

`src/lib/database.types.ts` espelha o schema. Depois de alterar uma migration, regenere:

```bash
npx supabase gen types typescript --project-id <id-do-projeto> --schema public > src/lib/database.types.ts
```

## Publicação (Vercel)

O app é estático (Vite) e fala direto com o Supabase, então qualquer hospedagem
estática serve. Usamos a Vercel; o `vercel.json` já configura as rotas da SPA
(qualquer endereço abre o `index.html`) e o cache do service worker.

1. Em **vercel.com**, entre com o GitHub e clique em **Add New → Project**.
2. Importe o repositório `duo-fit` (autorize o acesso da Vercel a ele, se pedir).
   O preset **Vite** é detectado sozinho; não mude Build Command nem Output Directory.
3. Em **Environment Variables**, adicione as mesmas do `.env.local`:
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` e, para o login do Google sem redirecionamento,
   `VITE_GOOGLE_CLIENT_ID`. Nunca a Secret key nem o Client Secret do Google.
4. Clique em **Deploy** e anote o endereço gerado (ex.: `https://duo-fit.vercel.app`).
5. **Supabase → Authentication → URL Configuration:**
   - **Site URL:** o endereço da Vercel (é para onde vão os links de confirmação de e-mail);
   - **Redirect URLs:** adicione `https://<seu-endereco>/**` e mantenha `http://localhost:5173/**`.
6. **Google Cloud → Clientes → DuoFit Web → Origens JavaScript autorizadas:** adicione
   `https://<seu-endereco>`. O URI de redirecionamento (callback do Supabase) não muda.

Cada push na `main` gera um deploy de produção; cada push na `develop` atualiza o domínio de dev
(Preview, com as variáveis do projeto DuoFit Dev e `VITE_APP_ENV=development`). Veja `docs/ambientes.md`.

## Notificações push

Configuração única. A chave **privada** VAPID e o segredo do webhook ficam só no
Supabase (secrets da Edge Function e Vault), nunca no front, no `.env.local` ou no Git.

1. **Gerar as chaves VAPID** (no seu computador):
   ```bash
   npx web-push generate-vapid-keys
   ```
   Guarde a *Public Key* e a *Private Key* num gerenciador de senhas.
2. **Chave pública no front:** na Vercel (*Settings → Environment Variables*) adicione
   `VITE_VAPID_PUBLIC_KEY` (ou `VT_VAPID_PUBLIC_KEY`, se a Vercel reclamar do nome) com a
   *Public Key* e faça **Redeploy**. Para testar local, ponha a
   mesma variável no `.env.local`.
3. **Migration:** rode `supabase/migrations/20261215000000_push_notifications.sql` no SQL Editor
   (ela ativa as extensões `pg_net` e `pg_cron`).
4. **Publicar a Edge Function** `supabase/functions/send-push/index.ts`:
   - **Pelo painel:** *Edge Functions → Deploy a new function → Via Editor*, nome `send-push`,
     cole o conteúdo do arquivo e publique. Depois, nos detalhes da função, **desligue
     “Verify JWT”** (quem chama é o banco, protegido pelo segredo do passo 5).
   - **Pela CLI:**
     ```bash
     npx supabase functions deploy send-push --no-verify-jwt --project-ref <id-do-projeto>
     ```
5. **Segredos no Vault** (SQL Editor; troque `<id-do-projeto>`):
   ```sql
   select vault.create_secret('https://<id-do-projeto>.supabase.co/functions/v1/send-push', 'push_function_url');
   select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'push_webhook_secret');
   select decrypted_secret from vault.decrypted_secrets where name = 'push_webhook_secret';
   ```
   O último comando mostra o segredo gerado: copie para o passo 6.
6. **Secrets da Edge Function** (*Edge Functions → Secrets*):
   | Nome | Valor |
   |---|---|
   | `VAPID_PUBLIC_KEY` | Public Key do passo 1 |
   | `VAPID_PRIVATE_KEY` | Private Key do passo 1 |
   | `VAPID_SUBJECT` | endereço do app, ex.: `https://duo-fit-tan.vercel.app` |
   | `PUSH_WEBHOOK_SECRET` | segredo mostrado no passo 5 |
7. **Testar:** no celular (iPhone: app instalado na Tela de Início), *Perfil → Ativar
   notificações neste aparelho → Enviar teste*.

**Diagnóstico:** *Edge Functions → send-push → Logs*, e no SQL Editor:
```sql
select created, status_code, content from net._http_response order by created desc limit 5;
```
`401` = segredo diferente entre Vault e função · `404` = URL errada ou função não publicada ·
`500` com "Função sem configuração" = faltou algum secret · `timed_out` com "DNS time" =
falha de rede intermitente do Supabase (a chamada nem chegou na função).

**Corrigir o `401`** (costuma ser um espaço ou quebra de linha colado junto): gere um segredo
novo no Vault, copie o valor mostrado e cole o mesmo no `PUSH_WEBHOOK_SECRET` da função
(*Edge Functions → Secrets*; não precisa republicar):
```sql
select vault.update_secret(id, replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
from vault.secrets where name = 'push_webhook_secret';

select decrypted_secret from vault.decrypted_secrets where name = 'push_webhook_secret';
```

## Arquitetura

```
supabase/migrations/   Schema, triggers, RPCs, RLS, Storage, Realtime e push
supabase/functions/    Edge Function send-push (entrega das notificações)
src/
├─ app/                Rotas (router.tsx), guards e providers
├─ lib/                Cliente Supabase, tipos do banco, datas, erros, compressão de imagem
├─ constants/          Recompensas, ícones, Categorias e modalidades, conquistas, emojis de reação
├─ types/              Tipos de domínio
├─ contexts/           AuthContext (sessão) e ChallengeContext (desafio na tela, o outro em andamento, eu, parceiro e os casais do duelo)
├─ services/           Funções que conversam com o Supabase (uma por domínio)
├─ hooks/              Hooks do React Query que usam os services
├─ components/
│  ├─ ui/              Botões, cards, chips, toggle, stepper, campos…
│  ├─ layout/          AppShell, BottomNav (+ FAB), PageHeader
│  ├─ reward/          Imagem do prêmio (RewardArt)
│  └─ brand/           Logo, mascotes, confete e tela de carregamento (SplashScreen)
└─ features/           Uma pasta por tela/fluxo (auth, onboarding, lobby, setup, home, diary, achievements, checkin, rules, profile, history, result)
```

**Fluxo de dados:** `componente → hook (React Query) → service → Supabase`.
Regras sensíveis (pontos, limite diário, Days Off, estorno, streak) ficam **no banco**, em triggers e
funções SQL. Assim o front não consegue burlar, e os números são sempre calculados a partir dos check-ins.

**Guards de rota** (`src/app/guards.tsx`): de acordo com o estado do usuário, levam para
Login → Lobby → Sala de espera → Abas do app. Quando um desafio termina, o Lobby abre antes a tela
de resultado (`/resultado/:id`), uma vez por pessoa.

**Desempenho:**
- Login e Home vêm no pacote principal. As outras telas são baixadas sob demanda (`lazy` das rotas, em
  `src/app/lazyPages.ts`). As abas e o Novo Check-in são pré-carregados quando o app fica ocioso. A
  compressão de fotos e os gráficos (aba Evolução) também só carregam quando são usados.
- **Atualizações leves:** React, router, Supabase e React Query ficam num arquivo à parte (`vendor`, em
  `vite.config.ts`). O nome dele só muda quando uma dessas bibliotecas é atualizada, então uma versão nova
  do app baixa na abertura só o nosso código (~55 KB em vez de ~220 KB, comprimidos).
- **Cache local (abre na hora):** os dados das consultas ficam salvos no `localStorage`
  (`src/lib/queryPersistence.ts`, chave `duofit:cache`, validade de 24 h, descartado a cada versão
  publicada). Do 2º acesso em diante, Home, Diário, Evolução e Perfil aparecem na hora com o último dado
  salvo e tudo recarrega em segundo plano logo após abrir. Só entram consultas que deram certo; a prévia
  de convite e os links temporários das fotos de perfil ficam de fora. Sair da conta apaga esse cache
  e os demais dados da conta no aparelho (`AuthContext`, `src/lib/accountStorage.ts`).
- **Pré-carga das abas:** com a Home aberta e o navegador ocioso, `usePrefetchTabData` baixa o código
  das abas (inclusive os gráficos) e já busca os dados do Feed, do Perfil e da Evolução. O Perfil também
  aparece na hora com o nome e a foto que já vieram com o desafio.
- **Abas do Diário montadas:** Feed e Evolução continuam montados ao trocar de aba (a escondida fica
  `inert`, invisível e sem altura). A Evolução é montada com o navegador ocioso e os gráficos entram
  logo após o 1º quadro, com esqueletos do mesmo tamanho no lugar (sem pulo de layout).
- **Mascotes dos modais:** o mascote de Cancelar desafio é pré-carregado quando a
  tela abre, para o modal já aparecer com a imagem.
- **Fotos do Supabase (Feed e perfil):** o service worker guarda cada foto depois da 1ª vez (cache
  `duofit-fotos`, "cache primeiro", até 200 fotos por 30 dias). A chave ignora o `?token=` dos links
  assinados, que muda a cada abertura do app; sem isso, toda foto era baixada de novo. As `<img>` dessas
  fotos usam `crossOrigin="anonymous"` (respostas com CORS, sem o custo de cota das respostas opacas).
  Sair da conta apaga esse cache (`src/lib/photoCache.ts`). Num teste com 4G lento simulado, reabrir o
  Diário passou de ~3 s (fotos baixadas de novo) para ~0,6 s (nenhum download).
- **Tamanho dos envios:** fotos de check-in com até 1080px (~200 KB) e de perfil com 256px (~20–60 KB,
  com cache de 1 ano no Storage, já que cada envio tem nome único).
- **Imagens fixas:** ao abrir as abas, o selo VS e os mascotes da modalidade na tela já começam a baixar
  em paralelo com os dados (`preloadTabImages`), para aparecerem junto com os cards. O Avatar mostra as
  iniciais coloridas enquanto a foto carrega.
- **Publicar sem espera:** ao publicar um check-in ou Day Off, a tela fecha assim que o banco confirma;
  o check-in novo entra na hora em "Hoje" e placar, meta e Feed recarregam em segundo plano.
- **Reações instantâneas:** o emoji acende no toque (atualização otimista) e volta atrás se o banco recusar.
- **Menos recarregamentos:** os dados do desafio ficam "frescos" por 5 min (trocar Feed ↔ Evolução ou de
  aba não refaz as consultas). O Realtime avisa quando algo muda; eventos causados por mim mesmo são
  ignorados (a mutação já atualizou o cache) e reações recarregam só o Feed. Ao voltar ao app depois de
  30 s em segundo plano, tudo recarrega (no celular o Realtime costuma cair em segundo plano).
- **Fontes no próprio app** (`src/assets/fonts/`): entram no cache do service worker já na 1ª visita. A abertura não
  depende do servidor do Google e a letra certa aparece mesmo sem rede. Sem `preload`: num 4G lento simulado ele
  atrasava a primeira pintura em ~0,5 s.
- **Menos re-renders:** cards do Feed e gráficos da Evolução com `React.memo`, contexto do desafio
  estável e a barra de progresso do Criar Desafio isolada (atualiza no máximo 1x por quadro).
- Se o código de uma tela não puder ser baixado (sem rede ou versão nova publicada), aparece uma tela
  amigável com "Recarregar o app" (`RouteErrorPage`) em vez do erro padrão do React Router.
- O "hoje" do desafio é reativo (`useChallengeToday` / `useChallengeTiming`): se o app ficar aberto ou
  em segundo plano durante a meia-noite, Home, Check-in e Diário passam para o novo dia sozinhos.
- Para medir o tamanho do pacote localmente, rode o build com `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_PUBLISHABLE_KEY` definidos (valores falsos servem). Sem eles, o app para de propósito
  na inicialização (`src/lib/supabase.ts`) e o build descarta quase todo o código, o que dá números irreais.

**Direção visual** (limpeza do Apple Fitness + toque tátil do Duolingo):
- Fundo `#F7F8FA`, títulos de seção direto no fundo (`PageSection`), cards com borda nítida e base
  mais grossa, sem sombra difusa. `<Card tone="...">` troca só a cor (branco, coral, turquesa, roxo
  ou perigo); `cardClasses()` dá o mesmo visual a botões e links.
- `cn()` (`src/lib/cn.ts`) só junta classes, **sem** tailwind-merge: se o componente já tem `size-5` e
  quem usa passa `size-4`, vence a que vem depois no CSS, não a passada. Por isso tamanhos ficam em props
  (`<Spinner size>`, `<LogoMark size>`, `<Avatar size>`) e o `p-4` do `<Card>` só muda com `px-`/`py-`/`pt-`/`pb-`.
- Cantos: `rounded-md` (12px) em botões pequenos, chips e campos; `rounded-2xl` (16px) em cards.
- Botões em `buttonClasses()` (`src/components/ui/buttonStyles.ts`). O efeito "afundar" vem da
  utilidade `press-3d`: a base é uma sombra sólida que some ao pressionar, sem mexer no layout.
- Coral `#F26444` para preenchimentos; `#C94629` para texto/links coral (contraste AA).
- Barras de progresso de destaque (Meta Cooperativa, cabo de guerra do Placar e Livro de Conquistas) usam o
  mesmo acabamento 3D: trilha e cores em `src/components/ui/progressStyles.ts` (16px, relevo na base) e o fio
  de brilho no topo em `<ProgressGloss>`. As mini barras dos cards de conquista ficam simples, sem brilho. Os gráficos de barras da Evolução
  (Consistência Semanal e Hidratação) saem do mesmo `<SeriesBarChart>` (grade, eixos, tooltip e barras do casal)
  e usam o mesmo acabamento via `<GlossyBar>` na prop `shape` do recharts
  (`src/features/diary/evolution/GlossyBar.tsx`); as cores dos gráficos (`src/constants/chartColors.ts`) são as
  mesmas das barras da Home.
- Ícones lucide com traço 2.5 (via `LucideProvider`); emojis em reações e nas falas dos mascotes; prêmios usam as imagens de `src/assets/rewards/` (`<RewardArt>`).
- Mascotes: a dupla de capivaras (coral e turquesa) em `<Mascot pose="...">`
  (`src/components/brand/Mascot.tsx`), nos momentos-chave: Login, Sala de espera, Day Off, meta cooperativa batida,
  Diário vazio, confirmação de cancelar desafio e Histórico. As imagens ficam em
  `src/assets/mascots` como WebP de 400px (~25 KB cada), cortadas sem a borda transparente. Não
  coloque PNGs grandes em `public/`: o PWA guarda todo `.png` de lá no cache offline.
- Placar da Home: VS dourado (`src/assets/brand/vs-gold.webp`, 192px para 80–96px exibidos, ~11 KB) e as
  capivaras do cabo de guerra (`tug-left.webp` turquesa e `tug-right.webp` coral, 168px para 48–56px, ~8 KB
  cada), com fundo transparente e cortadas sem a borda. Quando a cor cai no outro lado, a imagem é espelhada
  via CSS (sem arquivo extra).
- Selo 3D "Treino em Casal" no Feed (`src/assets/brand/selo-treino-casal.webp`, corações e halter em rosa): fundo
  transparente, 348px para até 116px exibidos, ~25 KB.
- Livro de Conquistas (`src/features/achievements`): ícone do livro em `src/assets/brand/achievements-book.webp`
  (fundo recortado, 144px para 44px exibidos, ~11 KB). As 28 medalhas 3D ficam em `src/assets/achievements/`
  (WebP de 160 a 256px, recortadas sem a borda transparente, 8 a 18 KB cada, ~340 KB no total), exibidas a 64px
  na grade e a 80px no detalhe. Bloqueada = a **mesma** imagem com filtro cinza (`.medal-locked`), sem
  arquivo extra. Carregamento: o service worker guarda todas na instalação, a Vercel serve `/assets/*` com
  cache de 1 ano (`immutable`, nomes com hash) e o Diário pré-carrega as imagens (`preload` + `decode()`)
  com o navegador ocioso. As cores coral, turquesa, roxo e ouro (`--color-gold*`) ficam no fundo do
  detalhe e nas barras.
- Card para compartilhar (`src/features/share`): canvas 1080×1920 num módulo carregado sob demanda. As
  medalhas em 480px para ele ficam em `src/assets/achievements/share/` (~30 KB cada) e ficam fora do
  cache offline (`globIgnores` no `vite.config.ts`): só baixam quando alguém compartilha.
- Meta de Água: azul próprio (`--color-water*`), diferente do turquesa do parceiro, para não confundir
  no gráfico do casal. As garrafinhas são SVG (`src/features/checkin/water/WaterBottle.tsx`), sem imagem.

## Status

- [x] Base: design system, componentes de UI, navegação inferior, PWA
- [x] Mascotes nos momentos-chave (Login, Splash, Sala de espera, Home, Day Off, meta batida, Diário vazio, cancelar desafio e Histórico)
- [x] Alterar senha no Editar perfil (confere a senha atual; contas do Google podem criar uma)
- [x] Redesign visual: todas as telas (design system base, Home, Diário, Regras, Perfil, Novo Check-in, Histórico, Resultado, Criar Desafio, Sala de espera, Login/Cadastro, Entrar no desafio, Lobby e 404)
- [x] Fluxo de entrada: Login/Cadastro (e-mail e Google), Lobby, Criar Desafio, Convite, Sala de espera
- [x] Categorias de treino (4 categorias + Hábitos Diários, pontos definidos só na criação, X1 1x por categoria por dia, extras para a Meta do Casal, modalidades com busca e Mais frequentes no check-in)
- [x] Home: Placar X1, Meta Cooperativa, Status de Hoje e Cutucada
- [x] Livro de Conquistas no Diário (28 medalhas em 3 seções, detalhe e comemoração com confete)
- [x] Meta de Água: meta pela pesagem semanal (2 L sem peso), escala de garrafinhas sem foto no check-in, card no Feed e Hidratação na Evolução
- [x] Novo Check-in + Day Off
- [x] Diário: Feed com reações e Evolução
- [x] Regras & Inventário
- [x] Perfil & Ajustes + Histórico de desafios
- [x] Notificações push (check-in do parceiro, cutucada, lembrete de pesagem e fim do desafio)
- [x] Tela de fim do desafio (vencedor, prêmios, retrospectiva e compartilhar) + aviso de último dia
- [x] Card 9:16 para os Stories (conquistas e meta cooperativa batida)
- [x] Modais com campo de texto centralizados e presos à área visível (teclado do celular)
