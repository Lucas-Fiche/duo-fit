# Regras de domínio (resumo técnico)

Resumo das regras com os arquivos que as implementam. O detalhe completo e os textos de tela estão em
`docs/regras-de-negocio.md`. Quando o banco garante uma regra, o app só espelha para dar feedback antes de enviar.

## Desafio, dupla e fases

- Status gravado: `waiting` | `active` | `cancelled` (`challenge_status`). "Encerrado" não é gravado: vale `hoje > end_date`.
- **Modalidade** (`challenges.mode`, textos em `src/constants/challengeModes.ts`): `couple` = **Duelo no Casal** (2 pessoas) e
  `teams` = **Duelo entre Casais** (4 pessoas; veja a seção própria). O restante deste documento vale para as duas, salvo aviso.
- Duelo no Casal: 2 membros no máximo; quem cria fica com a cor coral e quem entra, com turquesa. `join_challenge` + trigger `challenge_members_limit`.
- Até um desafio em andamento **de cada modalidade** por pessoa (`private.assert_can_start`; veja "Dois desafios ao mesmo tempo").
- Gate de rotas por fase: `src/app/guards.tsx` (`ChallengeGate`). Na fase errada, redireciona com aviso (`src/lib/lobbyNotice.ts`).

## Dois desafios ao mesmo tempo

Migration `20261231030000_two_challenges.sql`. Decisão em `docs/decisions/0008-dois-desafios-ao-mesmo-tempo.md`.

- **Desafio na tela:** `useCurrentChallenge` = o escolhido em "Seus desafios" (`src/lib/selectedChallenge.ts`), senão o que começou
  primeiro. `useChallenge()` devolve ele e `other` (o outro em andamento, ou nulo). `?desafio=<id>` (notificações) troca a escolha.
- **Check-in nos dois:** `publish_check_in_twice(p_main, p_twin)`, tudo ou nada. Cada linha passa pelo trigger do próprio desafio.
  Os motivos para não valer lá ficam em `src/features/checkin/shareRules.ts` (espelho do banco). Uma foto por desafio no Storage.
- **Vínculo:** `check_in_details.twin_check_in_id` / `twin_challenge_id` (só o casal lê). Remover dos dois: `delete_check_in_twice`.
- **Treino em Casal** só vai "junto" se o par é o mesmo; senão, entra lá como individual.
- **Day Off nos dois:** mesma RPC; gasta uma carta em cada um.
- **Peso:** o trigger `private.share_weight_log` repete a pesagem no outro desafio ativo com pesagem semanal. O botão roxo e o
  lembrete esperam 7 dias desde a última pesagem quando há dois.
- **Cache:** tudo de um desafio fica em `['challenge', id]`; ações que valem nos dois invalidam os dois.

## Duelo entre Casais (2 × 2)

Migrations `20261231000000_couples_duel.sql` (equipes e convites) e `20261231010000_couples_duel_rules.sql` (check-ins, placar
e avisos). Decisões em `docs/decisions/0007-duelo-entre-casais.md`. Lançado na 1.1.0 (`COUPLES_DUEL_ENABLED`, `src/lib/env.ts`, esconde a criação se for desligada).

- **O casal** = membros com o mesmo `team_id`. No front: `partner` (nunca é um adversário) e `duel` (`myTeam`, `rivalTeam`,
  `teams` com o meu primeiro) em `ChallengeContext`. No banco: `private.partner_of` e `is_my_couple`.
- **Equipe** (`challenge_teams`): nome (1 a 30), cor (coral, turquesa ou azul) e mascotes (capivaras, lobos-guará, onças-pintadas ou ariranhas), sem
  repetir entre os dois casais (`src/constants/teams.ts`). A cor do casal é a cor das duas pessoas em todas as telas.
- **Três convites:** `challenges.invite_code` chama o casal adversário (`join_as_rival_team`, que cria a equipe) e
  `team_invites.code` completa cada casal (`join_challenge`). Cada casal só vê o próprio código.
- **Início:** começa quando a 4ª pessoa entra, na data escolhida; se ela já passou, começa nesse dia com a duração completa.
  Antes disso, quem entrou pode sair (`leave_challenge`) e quem criou pode cancelar.
- **Placar do casal** (`get_team_scoreboard`) = pontos dos dois (com streak) + bônus de Treino em Casal, 1x por dia.
  Vence a maior soma; desempate por mais dias em que os dois treinaram; empate nos dois é empate real. Não há Meta Cooperativa.
- **Extra na mesma categoria** não soma nada: aparece no Diário com o selo "Categoria já pontuada".
- **Entre adversários:** dá para ver treinos e reagir. Cutucada, Treino em Casal e push de check-in são só com o par (garantido no banco).
- **Só o casal vê:** litros de água, motivo do Day Off e conquistas (27: sem "Meta Batida").
- **Cancelar em andamento:** um "sim" de cada casal. O primeiro vira pedido (`challenge_teams.cancel_requested_at`), que pode ser
  retirado (`withdraw_cancel_request`); o segundo encerra sem vencedor (`cancel_active_challenge`).

## Pontuação: modo competitivo × Meta Cooperativa

- **Placar Competitivo** (nome interno `x1`/`competitive_points`): cada categoria pontua **1x por dia por pessoa**.
  O 2º check-in da mesma categoria no dia (extra) vale 0 no placar, mas soma inteiro na Meta Cooperativa.
  Quem decide é o banco (trigger `check_ins_before_insert`, `20261225000000_activity_categories.sql`).
- Placar = pontos competitivos + streak (`get_scoreboard`, `src/services/scoreboard.service.ts`).
- Vencedor: mais pontos. Desempate pelo maior melhor streak. Empate nos dois casos é empate real (`src/lib/standings.ts`).
- **Meta Cooperativa:** todos os pontos dos dois + bônus de Treino em Casal, 1x por dia para o casal (`get_coop_progress`).
  O ritmo fica em `src/lib/coopPace.ts`: atrás do ritmo, "Ritmo: X pts/dia" (`formatPacePoints`/`PACE_LABEL`,
  sem til); meta batida mostra "Meta batida", nunca "0 pts/dia".
- **Treino em Casal:** um check-in com "Treinamos juntos hoje?" cria a cópia do parceiro no banco (`source_check_in_id`).
  A cópia pontua pelas regras do dia do parceiro (`20261226000000_together_counts_for_both.sql`).
  A mesma modalidade não pode ser solo para um e junto para o outro no mesmo dia (`src/features/checkin/togetherRules.ts`).
- **Remover check-in** (`delete_check_in`, `20261230000000_delete_own_check_in.sql`): só o autor, só check-in de
  atividade (Day Off não), só com o desafio ativo e hoje ≤ `end_date`. Menu "⋮" no cabeçalho do card do Feed
  (`CheckInMenu` → "Remover check-in") + confirmação (`RemoveCheckInSheet`). O banco, na mesma transação:
  apaga as reações (cascade); se o removido valia no placar, o próximo check-in da mesma categoria no dia herda
  os pontos; sem outro treino no dia, devolve o Day Off estornado (se ainda couber no limite).
  **Treino em Casal:** removendo o original, a cópia do parceiro continua como treino individual (sem foto,
  sem "junto") e o bônus do dia sai; removendo a cópia, o original deixa de ser "junto". Nunca apaga o check-in do parceiro.
  A RPC devolve o caminho da foto e o app apaga do Storage (melhor esforço) e do cache do aparelho.
- **Streak:** dia com treino ou com Day Off não estornado. A sequência atual termina hoje ou ontem. Exibido como `Xd` (ex.: "3d").

## Categorias, hábitos e limites do Setup

- Catálogo fixo: 4 categorias de treino + 2 hábitos (Água, Dieta 100%) em `src/constants/activityCatalog.ts`.
  Pelo menos 1 categoria de treino precisa estar ativa (`create_challenge`).
- Pontos de 0,5 a 100, de 0,5 em 0,5 (`activities_points_range`). Não podem ser editados depois da criação: não há UPDATE em `activities`.
- Comprovação fixa por categoria: treino = foto na hora (`live_photo`), Dieta = foto/print (`photo_or_print`), Água = sem foto (`none`).
- Cada modalidade vale 1x por dia por pessoa, comparada sem acento e sem diferença de maiúsculas (`check_ins_one_modality_per_day`).
- **Meta Cooperativa no Setup:** cálculo automático por intensidade (50/70/85%) ou valor manual
  (`src/lib/coopGoal.ts`, `src/features/setup/CoopGoalSelector.tsx`). `MAX_COOP_GOAL = 99_999`.
  O valor manual precisa ser > 0 e ≤ 99.999, e o erro aparece embaixo do campo.
- **Rascunho do Setup:** só existe em memória (`useReducer` em `src/features/setup/useChallengeDraft.ts`).
  Começa sempre em branco (sem nome, sem prêmios) e não é persistido.
- Check-in publicado não se edita (sem UPDATE). Só o autor remove, pela RPC `delete_check_in` (veja Pontuação); não há DELETE direto. Não existe check-in retroativo.

## Meta de Água

- Constantes em `src/constants/water.ts`: garrafa de 500 ml, 35 ml/kg, faixa de 1 a 6 L, 2 garrafas bônus, padrão de 2 L.
- A meta vem do **último peso do próprio usuário**, calculada no cliente só com as pesagens dele.
  No banco, `water_goal_ml` é interna (SECURITY DEFINER, sem permissão de execução para os papéis do app)
  e serve para validar no trigger. O peso do parceiro nunca é lido.
- Pontua só com 100% da meta (o trigger recusa se `water_ml` < meta). Não tem foto: o banco zera `photo_path`. Faixa gravável: 500 ml a 10 L.
- Rascunho do dia no aparelho (`duofit:agua:<challengeId>:<user_id>`, `src/features/checkin/water/useWaterDraft.ts`).
  É apagado ao publicar e ao virar o dia.

## Pesagem semanal

- `weight_logs` só do dono. A semana é a **semana do desafio** (S1 começa em `start_date`, trigger
  `weight_logs_before_write`), a mesma do push de lembrete. Não é a semana de segunda a domingo.
- **Botão roxo da Home** (`WeightFab`, `useWeeklyWeightPrompt`): aparece só com `weekly_weight_enabled` no desafio,
  "Lembrete semanal de pesagem" (`profiles.weekly_weight_reminder`) ligado, desafio em andamento, sem pesagem
  na semana atual e semana não ignorada.
- **Modal único** (`WeightSheet`, `src/features/weight/`), aberto pela Home, pelo Perfil (`/perfil?peso=1`) e pela Evolução
  (`/diario?aba=evolucao&peso=1`). Mostra a pesagem anterior e a meta de água do valor digitado; aviso "Só você vê o seu peso"; aceita vírgula
  ou ponto, 20–400 kg (`src/lib/weight.ts`). O **índice de evolução** citado nele é a linha de peso da Evolução.
  A situação da semana (pesagem atual, anterior, desafio encerrado) vem sempre de `useWeekWeight`.
- "Ignorar peso desta semana" grava `duofit:peso-ignorado:<user_id>:<challengeId>:S<semana>` = `1` neste aparelho
  (apagado no logout). Na semana seguinte o botão volta.

## Dieta 100%

- Hábito diário, 1x por dia. Comprovação foto **ou** print da galeria (`photo_or_print`). Não tem nível de esforço (`effort = null`).

## Datas, dias restantes e fuso

- Cada desafio tem `timezone` (padrão `America/Sao_Paulo`). "Hoje" = `todayIn(timezone)` (`src/lib/dates.ts`, `Intl` `en-CA`).
  Datas ISO são lidas ao meio-dia UTC para não escorregar de dia.
- `end_date = start_date + duration_days - 1` (coluna gerada).
- **Dias restantes** = `max(0, daysBetween(hoje, end_date))`, sem contar hoje (`src/lib/challengeTiming.ts`).
  Exemplo: 30 dias criado hoje → "29 dias restantes". No último dia: "Último dia!". Antes do início: "Começa amanhã" ou "Começa em N dias".
- O ritmo da Meta Cooperativa usa os dias restantes **incluindo hoje** (`daysBetween + 1`, `src/lib/coopPace.ts`).

## Convites

- Código de 6 caracteres (o app já aceita até 8) em `challenges.invite_code` (e em `team_invites.code`, no Duelo entre Casais), normalizado no banco (`normalize_invite_code`). Link `/convite/<código>`.
- `get_invite_status` (anon e autenticado) devolve só `open` | `full` | `cancelled` | `ended` | `invalid`.
- `get_invite_preview` (apenas autenticado) devolve uma projeção fechada: nome do desafio, **primeiro nome** do criador,
  datas, duração, meta e os títulos/imagens dos prêmios, **só com o convite aberto**
  (`20261228000000_invite_preview_details.sql`, `20261229000000_private_avatars_and_invite_preview.sql`).
- Sem login, o convite abre o Login na aba **Entrar** e volta ao convite depois do login (`src/features/auth/inviteRedirect.ts`).
  Convite inválido ou completo leva ao Lobby.
- O código fica na Sala de espera enquanto falta o parceiro. Com a dupla completa, o Perfil mostra "Dupla completa com {nome}".

## Onboarding e instalação PWA

- Abre uma vez por conta. O visto fica em `user_settings.onboarding_completed` (só o dono lê) e no aparelho
  (`src/lib/onboardingStorage.ts`, `src/services/onboarding.service.ts`, `src/hooks/useOnboarding.ts`).
- **6 slides** no navegador, **5** em modo standalone (sem o de instalação) (`src/features/onboarding/slides.tsx`). O 1º, “Dois jeitos de competir”, e o que fala de dois desafios só existem com `COUPLES_DUEL_ENABLED`; sem a flag são 5 e 4.
- Quem já tinha visto o tutorial recebe **um aviso único** com o slide das duas modalidades (`DuelsNews.tsx`), só na Home e no Lobby e só com a flag.
  O visto do aviso é do aparelho (`duofit:novidade-dois-duelos`), sem dado da conta.
- Cenários do slide de instalação (`src/features/onboarding/installScenario.ts`): `in-app` (navegador embutido),
  `prompt` (Chrome/Android), `installed`, `ios`, `fallback` (instrução pelo menu).
- Detecção em `src/lib/pwaInstall.ts` (`getInstallState`) e `src/hooks/useInstallPrompt.ts`. iOS em `src/lib/device.ts`.
- Nunca bloqueia: Pular, Esc e "Continuar no navegador" sempre fecham. Se o banco falhar, o tutorial não abre.

## Conquistas, Diário e cutucadas

- 28 conquistas (7 do casal, 6 de duelo, 15 individuais). Tabela completa em `docs/regras-de-negocio.md`; decisão em
  `docs/decisions/0009-conquistas-para-sempre.md`. Arquivos: `src/lib/achievements.ts`, `src/constants/achievements.ts`.
- **A medalha é da pessoa, para sempre** (`user_achievements`, 1 linha por pessoa, conquista e desafio). O app lê tudo por
  `get_achievement_book`, que grava o que ficou pronto; `get_achievements` só calcula o progresso do desafio.
  Conquista nova = regra em `get_achievements` + item em `ACHIEVEMENTS`. Se for de uma vez só, ponha a chave na lista de
  `private.record_achievements` **e** `isOnce`. Para valer no histórico sem comemorar, repita o bloco final da 20261231070000.
- Comemoração: `seen_at` no banco, marcado por `mark_achievement_seen`. Nada no aparelho.
- `disciplina_balanca` é `isPrivate`: o banco só devolve a linha do próprio usuário. Nunca a mostre ao parceiro nem a compartilhe.
- Feed (`src/features/diary/feed/`): 10 por página, filtros Todos/Meus/Parceiro/Treinos Juntos na URL (`?filtro=`);
  no Duelo entre Casais, Todos/Meu Casal (`feedFilterOptions.ts`).
  Treino em Casal = 1 card rosa. A cópia do parceiro não aparece. Conquistas entram como postagens.
- Reações: em check-in de qualquer outro participante, 🔥 👏 💪 ❤️ (`src/constants/reactions.ts`).
- Cutucada: 1 por dia por remetente, respeitando `allow_nudges` do parceiro (`src/services/nudges.service.ts`, índice único no banco).
- Day Off: uso manual, máximo 1 por dia, estorno automático se a pessoa treinar no mesmo dia (`refund_day_off_on_workout`).
- Push: o banco decide texto e destinatário. A Edge Function `send-push` só cifra e entrega.
