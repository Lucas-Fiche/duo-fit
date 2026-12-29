# Segurança

O repositório é **público**. Este documento descreve o estado real do código. Itens que só existem na configuração
do projeto Supabase aparecem marcados como **[Verificar no painel do Supabase]**.

## Autenticação e sessão

- **Google:** Google Identity Services em popup + `supabase.auth.signInWithIdToken`, com nonce de uso único:
  o hash SHA-256 vai ao Google e o nonce bruto vai ao Supabase (`src/lib/googleIdentity.ts`,
  `src/features/auth/GoogleButton.tsx`, `src/services/auth.service.ts`). Sem `VITE_GOOGLE_CLIENT_ID`, ou se o script
  não carregar, o app cai no `signInWithOAuth` por redirecionamento. O client secret do Google fica **só** no Supabase.
- **E-mail/senha:** mínimo em `MIN_PASSWORD_LENGTH` (`src/lib/formValidation.ts`, hoje 8), usado em cadastro, redefinição,
  troca de senha e na mensagem `weak_password` (`src/lib/errors.ts`). O servidor precisa do mesmo mínimo
  **[Verificar no painel do Supabase: Auth → mínimo de senha = 8]**.
- **Troca de senha:** o app confere a senha atual antes de `updateUser`, porque o Supabase aceita trocar sem ela. A conferência usa um
  cliente à parte (`createIsolatedClient`, só na memória), encerrado em seguida: a sessão aberta não é trocada nem derrubada.
  Só com "Secure password change" ligado e login antigo a sessão é renovada, com a senha já conferida.
- **Contas de teste (só dev):** o acesso rápido do login é decidido no build (`__DEV_LOGIN__`, `vite.config.ts`) e nunca entra no de
  produção. Use a constante direto no `import()`: importada de outro arquivo, o Vite geraria o arquivo das contas mesmo sem usá-lo.
  A senha nunca vai em `VITE_*` (o site de dev é aberto): fica no aparelho (`duofit-dev:senha-teste`), fora da limpeza do logout.
- **`/redefinir-senha`:** só mostra o formulário a quem veio do link do e-mail (`isPasswordRecovery`, evento `PASSWORD_RECOVERY`
  no `AuthContext`). Estar logado não basta: aí a troca é no Editar perfil, com a senha atual.
- **Esqueci a senha:** mostra a mesma mensagem com ou sem conta cadastrada (não revela se o e-mail existe).
- **Logout** (`signOut` em `auth.service.ts` + `AuthContext` em `SIGNED_OUT`):
  1. remove a inscrição de push do aparelho;
  2. chama `supabase.auth.signOut({ scope: 'local' })`: sai só deste aparelho e funciona até sem internet;
  3. apaga o cache de fotos do service worker e os links assinados em memória;
  4. limpa o React Query em memória e o cache persistido (`duofit:cache`);
  5. apaga o registro local do tutorial (`duofit:onboarding_completed:<user_id>`); o do aviso de novidade (`duofit:novidade-dois-duelos`) fica, pois não identifica ninguém;
  6. apaga rascunho de água e "esconder peso" (`clearAccountStorage`, `src/lib/accountStorage.ts`).
     Os passos 3 a 6 ficam no `AuthContext`: valem também quando a sessão vence ou é revogada, não só no botão.
     Toda chave nova de `localStorage` ligada à conta deve usar um prefixo registrado nesse arquivo.
- O cache persistido (`src/lib/queryPersistence.ts`) dura 24 h e é descartado a cada build (`__BUILD_ID__`).
  Prévia/status de convite, links temporários de avatar e onboarding nunca são persistidos.

## Classificação dos dados

| Classe | Exemplos | Quem vê |
|---|---|---|
| Público no convite | nome do desafio, primeiro nome do criador, datas, duração, meta, títulos/emojis dos prêmios, status do convite | quem tem o código (status: inclusive anônimo; prévia: só logado e só com o convite aberto) |
| Compartilhado no desafio | `display_name`, avatar, check-ins (modalidade, pontos, foto, legenda, esforço), reações, placar, saldo de Days Off, nome/cor/mascotes dos casais | todos os participantes (2 no Duelo no Casal, 4 no Duelo entre Casais) |
| Só do casal | litros de água e motivo do Day Off (`check_in_details`), conquistas (as do casal, só as minhas; as individuais, as minhas e as do parceiro atual), cutucadas, código de convite do casal (`team_invites`) | o usuário atual e o próprio parceiro, nunca o casal adversário |
| Privado | `weight_kg` e pesagens, a conquista Disciplina na Balança e o progresso dela, `user_settings` (inclui `onboarding_completed`), e-mail, inscrições de push, preferências locais | só o próprio usuário |

O avatar fica num bucket **privado** (`avatars`): o perfil guarda o caminho e o app gera um link de 1 h
(`useAvatarSrc`, `src/services/storage.service.ts`). Fotos da conta Google continuam como URL externa.

## Superfícies sensíveis

- **Prévia de convite:** RPC SECURITY DEFINER com projeção fechada, que só responde com o convite aberto.
  No Duelo entre Casais devolve também nome, cor, mascotes e primeiros nomes dos casais que já entraram.
  Nunca devolva e-mail, avatar, peso, check-ins ou o nome completo.
  Qualquer coluna nova exige revisão.
- **Upload de foto:** compressão e recodificação em JPEG no cliente (remove EXIF/GPS, `src/lib/image.ts`).
  O caminho é `{challenge_id}/{user_id}/...` e as policies do Storage conferem a pasta do próprio usuário.
  O bucket limita tamanho e tipo (3 MB no check-in, 1 MB no avatar; JPEG/PNG/WebP).
- **Duelo entre Casais:** a tela do convite avisa o que os 4 participantes veem (`DuelPrivacyNote`). Litros de água são
  tratados como dado do casal porque a meta deriva do peso (ADR 0004). Front novo lê litros e motivo do Day Off só de `check_in_details`.
- **Pesagem semanal:** o botão roxo da Home lê só as pesagens do próprio usuário. "Ignorar a semana" fica no
  aparelho como `1` (sem peso nem data) e sai no logout. Nada de peso vai para Feed, placar, convite ou consulta do parceiro.
- **Remover check-in:** o Storage só deixa apagar foto da própria pasta. Fotos já baixadas pelo aparelho do parceiro
  podem ficar no cache dele até o logout (o link assinado expira em 1 h).
- **Envio duplo:** botões de envio ficam travados durante a mutation. As regras críticas (1 modalidade por dia,
  1 cutucada por dia, 1 Day Off por dia, limite de pessoas por desafio e por casal, treino junto) têm índice único ou trava no banco.
- **Cliente:** só a chave publicável do Supabase. **Nunca** `service_role`, senha do banco, VAPID privada,
  `PUSH_WEBHOOK_SECRET` ou client secret do Google no front, em `.env*`, na Vercel, no Git ou no chat.
  Tudo que tem prefixo `VITE_*` vai para o bundle e é público por definição.
- **Pontos e regras:** pontos, comprovação, `competitive_points` e meta de água são decididos no servidor.
  O cliente não consegue enviar outros valores.
- **Push:** a Edge Function `send-push` é chamada pelo banco e protegida por `PUSH_WEBHOOK_SECRET`
  **[Verificar no painel do Supabase: segredos da função e Vault]**.
- **Headers** (`vercel.json`): `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `no-cache` em `sw.js`/manifest. A CSP libera só o próprio app, `*.supabase.co` (HTTPS e WSS),
  o Google Identity Services (`accounts.google.com/gsi/`), fotos `*.googleusercontent.com` e workers `blob:`
  (compressão de foto). `style-src` tem `'unsafe-inline'` por causa dos atributos `style` do React.
  Nova origem externa (CDN, analytics, outro domínio do Supabase) exige atualizar a CSP no mesmo commit.

## Ambientes (dev × produção)

- Dois projetos Supabase separados (produção e **DuoFit Dev**) e dois conjuntos de segredos: par VAPID, segredo do
  webhook, Vault e secrets da Edge Function próprios em cada um. Nunca reaproveite a chave privada de produção em dev.
- Dev só tem contas de teste. Não copie dados de produção (fotos, pesos, e-mails) para dev.
- Na Vercel, as variáveis `VITE_*` de Production e de Preview apontam para projetos diferentes. Um preview com as
  variáveis de produção é um risco: confira antes de testar fluxos de escrita.
- Supabase CLI: o token de login e o vínculo ficam no computador do dono (`supabase/.temp/` está no `.gitignore`);
  a senha do banco é digitada quando a CLI pede, nunca na linha de comando, em arquivo ou no chat.
  `supabase/config.jsonc` não tem segredos e não deve ser enviado com `config push`.

## RLS, Storage e migrations

Versionado em `supabase/migrations/` (26 arquivos, de `20261213000000_init.sql` a `20261231070000_permanent_achievements.sql`):

- RLS ligado em todas as tabelas. A permissão é revogada de `anon`/`authenticated` e depois concedida tabela a tabela e coluna a coluna.
- `profiles`: leitura própria ou de quem divide desafio não cancelado (`shares_challenge_with`). UPDATE só em colunas permitidas;
  o nome não pode ser vazio e a foto é um caminho da própria pasta ou da conta Google.
- `challenges`, `challenge_members`, `challenge_rewards`, `activities`: leitura só para membros.
  Escrita apenas por RPCs SECURITY DEFINER com `search_path = ''`.
- `check_ins`: membros leem e cada um insere só o seu. Sem UPDATE e sem DELETE direto: remover é só pela RPC
  `delete_check_in` (SECURITY DEFINER), que confere `auth.uid() = user_id`, tipo atividade e desafio em andamento.
  `publish_check_in_twice` e `delete_check_in_twice` agem em dois desafios e conferem as mesmas regras em cada um.
  O vínculo entre os dois check-ins fica em `check_in_details`: o adversário não sabe que existe outro desafio.
- **Ordem dos triggers:** no `check_ins`, `check_ins_guard` (dono e foto enviada) roda antes de `check_ins_validate`. Triggers BEFORE
  rodam antes das policies de INSERT: um trigger que lê dado privado confere `auth.uid()` primeiro.
- `challenge_teams`: leitura só para membros do desafio. `team_invites` e `check_in_details`: só o próprio casal
  (`is_my_couple`). Nenhuma tem escrita direta: só por RPC ou trigger.
- `reactions`: só no check-in de outro participante. Cada um apaga só as próprias.
- `weight_logs`: SELECT/INSERT/UPDATE só do dono (UPDATE só em `weight_kg`).
- `user_achievements`: sem policy e sem grant, fechada para o app. Só `get_achievement_book` lê (as minhas + as individuais do parceiro
  atual, sem Disciplina na Balança e sem dizer com quem ou em que desafio foram ganhas) e só o banco grava.
- `nudges`: remetente/destinatário leem. Insere como remetente, só para o próprio parceiro e com o desafio em andamento (trigger `nudges_before_insert`). Só o destinatário marca `seen_at`.
- `push_subscriptions`, `user_settings`: só o dono. O endereço de push precisa ser do Google, da Apple, da Mozilla ou da Microsoft
  (`register_push_subscription`); ficam os 10 aparelhos mais recentes.
- Storage: `checkin-photos` privado (dono escreve/apaga na própria pasta; os outros membros só leem foto usada por um check-in).
  `avatars` privado (dono escreve/apaga na própria pasta; quem divide desafio só lê a foto atual).

O que **não** está no repositório e precisa ser conferido:

- Histórico da CLI alinhado nos dois projetos desde 2026-12-26 (as 18 primeiras; produção registrada com
  `migration repair`). Confira antes de cada release com `npm run db:status` (dev) e
  `npx -y supabase@3.8.0 migration list --remote=<ref>` (produção).
- **[Verificar no painel do Supabase]** provedores de Auth, URLs de redirecionamento permitidas, confirmação de e-mail,
  "Secure password change" e proteção contra senha vazada.
- **[Verificar no painel do Supabase]** configuração dos buckets (privado/público, limites), conferindo se bate com as migrations.
- **[Verificar no painel do Supabase]** segredos da Edge Function, Vault e jobs agendados (lembrete de pesagem, fim do desafio).
- **[Verificar no painel do Supabase]** que não há policies criadas à mão fora das migrations.

## Checklists

**Ao criar tabela, coluna ou RPC**

- [ ] Migration nova e datada. Nunca editar migration já aplicada.
- [ ] `enable row level security` + `revoke all` + grants explícitos (por coluna, quando houver UPDATE).
- [ ] RPC SECURITY DEFINER com `set search_path = ''`, checagem de `auth.uid()` e de participação no desafio.
- [ ] `revoke execute ... from public, anon` e grant só para quem precisa.
- [ ] Nenhum dado privado (peso, e-mail, settings) visível ao parceiro, nem em mensagem de erro.
- [ ] `src/lib/database.types.ts` e README atualizados.

**Ao mexer no front**

- [ ] Só a chave publicável. Nenhum segredo em código, `.env.example`, logs ou mensagens de erro.
- [ ] Nova chave em `localStorage`: avaliar se precisa ser limpa no logout.
- [ ] Upload passa por `src/lib/image.ts` e respeita o caminho `{challenge_id}/{user_id}/`.
- [ ] Exemplos e seeds usam dados genéricos (`usuário atual`, `parceiro`, `<user_id>`), sem senha fixa.
