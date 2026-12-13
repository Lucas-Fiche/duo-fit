# DuoFit — Regras de negócio

Documento de referência das regras implementadas. Onde a regra é garantida
pelo banco, o arquivo/objeto SQL está indicado entre parênteses.

## Desafio e dupla

- Cada desafio tem **exatamente 2 pessoas**. Quem cria é **Coral**; quem entra pelo convite é **Turquesa** (`UNIQUE (challenge_id, color)`).
- Cada pessoa participa de **um desafio por vez** (aguardando parceiro ou em andamento) (`has_ongoing_challenge`).
- Fluxo: Login → Lobby → *Criar Novo Desafio* (Setup) → Sala de espera com código/link → parceiro entra → desafio fica `active`.
- O código de convite tem 6 caracteres, sem letras/números ambíguos (`generate_invite_code`).
- O desafio termina quando a data de hoje passa de `end_date` (não há status "finished" gravado).
- Quem criou pode **cancelar** o desafio enquanto ele está na sala de espera (`cancel_challenge`).

## Pontuação

- **Competitivo (X1):** soma dos pontos dos check-ins de cada pessoa + **streak** (dias seguidos ativos) (`get_scoreboard`).
- **Cooperativo:** soma dos pontos dos dois + bônus de Treino Junto, rumo à meta definida no Setup (`get_coop_progress`).
- **Bônus de Treino Junto:** vale **1 vez por dia para o casal**, mesmo que os dois marquem o toggle. Só entra na barra cooperativa.
- Os pontos de cada check-in são copiados da atividade **no servidor** (o cliente não consegue enviar outro valor).

## Regras & Inventário

- Tela só de consulta (as regras são definidas no Setup e não mudam durante o desafio).
- **Prêmios em jogo:** o do X1 (“pago pelo 2º lugar”) e o cooperativo, com a meta em pontos.
- **Cartas de Imunidade:** saldo de cada um (“2/3”, um escudo por carta). O saldo vem de `get_scoreboard` e já considera estornos. Se o desafio tem 0 cartas, a tela avisa.
- **Catálogo de Pontos:** atividades na ordem do Setup, com a prova exigida e se “conta como treino”, mais o Bônus Treino Junto (só aparece se o bônus for maior que 0).

## Catálogo e check-in

- Catálogo configurável no Setup: nome, ícone, pontos, comprovação e “conta como treino”.
- **Limite diário:** cada atividade 1x por dia por pessoa (índice único `check_ins_one_activity_per_day`).
- **Comprovação:**
  - `live_photo` (“Foto na hora”): input com `capture` para abrir a câmera direto.
  - `photo_or_print` (“Foto/Print”): permite escolher da galeria.
  - `none`: sem foto.
  - Atividades com comprovação exigem foto (trigger `check_ins_before_insert`).
- Fotos são **comprimidas no navegador** (JPEG, até ~400 KB, máx. 1600 px) antes do upload, num Web Worker servido pelo próprio app (`src/lib/image.ts`).
- O check-in tem nível de esforço (1–5) e legenda curta (até 280 caracteres).
- A data do check-in é sempre **hoje, no fuso do desafio** (`America/Sao_Paulo`). Não existe registro retroativo.
- Check-in só é aceito com o desafio `active` e entre a data de início e a data final.
- **Check-in publicado é definitivo:** não pode ser editado nem apagado (nesta versão).

## “Conta como treino”

Só atividades marcadas como treino (padrão: Musculação e Cardio):
- mantêm o **streak**;
- **estornam** a carta de imunidade do dia;
- permitem o toggle **Treinamos juntos hoje?**;
- contam para “Ana já treinou hoje” e para a Consistência Semanal.

Dieta e Água somam pontos, mas não fazem nada disso.

## Sem VAR — reações

- Não existe aprovação nem contestação: o check-in publicado já conta os pontos na hora.
- O parceiro reage com 🔥 👏 💪 ❤️ (não dá para reagir ao próprio check-in). Cada emoji liga/desliga; dá para usar mais de um.
- No próprio check-in a pessoa vê as reações recebidas (“🔥 Ana reagiu”).
- Cards de Day Off não recebem reações.

## Diário → Feed

- Todos os check-ins do casal, do mais recente para o mais antigo, 10 por vez (“Carregar mais”).
- Filtros: Todos, Meus, Parceiro e Treinos Juntos (check-ins com “Treinamos juntos hoje?”). O filtro fica na URL (`/diario?filtro=parceiro`), e o botão “Ver treino e reagir 👏” da Home já abre filtrado no parceiro.
- As fotos ficam num bucket privado; o Feed gera links temporários (1 h), guardados em memória para não pedir de novo a cada recarga.
- Carta estornada aparece no Feed como “Estornada: treinou no mesmo dia”.

## Cartas de Imunidade / Day Off

- Quantidade por pessoa definida no Setup (0 a 10).
- **Uso sempre manual.** O app nunca ativa uma carta sozinho.
- Efeito: protege o streak do dia, soma 0 pontos, sem foto/esforço, motivo opcional. Gera card compacto no Feed.
- Não dá para usar se já treinou no dia, nem se o saldo acabou. Máximo 1 por dia.
- **Estorno automático:** se a pessoa usar a carta e depois fizer um check-in de treino no mesmo dia, a carta volta ao saldo (trigger `refund_day_off_on_workout`).
- Saldo = cartas do Setup − cartas usadas e não estornadas (nada de contador que possa dessincronizar).

## Streak

- Dia ativo = dia com check-in de treino **ou** com carta de imunidade não estornada.
- Streak atual = sequência de dias ativos que termina **hoje ou ontem** (hoje ainda dá tempo de treinar).
- Maior sequência = maior bloco de dias ativos seguidos.

## Peso e evolução

- Pesagem semanal opcional (ligada no Setup). Uma por semana (S1, S2… a partir do início); pode corrigir na mesma semana.
- **O peso é privado:** só a própria pessoa vê o seu (RLS em `weight_logs`).
- Banner “Pesagem semanal” aparece enquanto o peso da semana atual não foi registrado; depois vira “registrado · Editar”. Não aparece depois que o desafio termina.
- Gráfico de peso só com a linha da própria pessoa, na cor dela. O botão de olho esconde os valores (preferência lembrada no aparelho).
- Consistência Semanal: dias com treino por semana, casal lado a lado, nas últimas 4 semanas. Cada pessoa mantém sempre a sua cor.
- Grid 2x2: Total de Treinos Juntos (dias com bônus), Maior Sequência (a maior entre os dois), Atividade Favorita (mais registrada pelo casal) e Total de Check-ins (sem contar Day Off).

## Cutucada

- Na Home, se o parceiro ainda não treinou: botão **Cutucar parceiro** (1 por dia, respeitando a preferência “Permitir cutucadas”).
- Se já treinou: **Ver treino e reagir 👏**.
- Quem recebe vê o aviso “Fulano te cutucou!” no topo da Home até dispensar (marca como vista).
- Nesta versão as cutucadas chegam **dentro do app** (Realtime). Notificação push fica para uma fase posterior.

## Perfil & Ajustes

- **Editar perfil:** nome de exibição (2 a 40 letras) e foto. A foto é comprimida no navegador (512 px, JPEG) e vai para o bucket público `avatars` como `{user_id}/avatar-{data}.jpg`; a anterior é apagada depois que a nova é salva.
- **Notificações:** “Permitir cutucadas” já vale agora (o banco recusa cutucadas se estiver desligado). “Novo check-in do parceiro” e “Lembrete semanal de pesagem” ficam salvos para as notificações push (fase posterior). O lembrete de pesagem só aparece se o desafio tiver pesagem semanal.
- **Instalar App:** no Chrome/Android aparece o botão de instalar; no iPhone, o passo a passo do Safari (Compartilhar → Adicionar à Tela de Início); se já estiver instalado, o card só confirma.
- **Histórico de desafios** (`/historico`, também no Lobby): desafios que já passaram da data final, com o placar final, quem venceu o X1 (ou empate) e se a meta do casal foi batida. Cancelados na sala de espera não aparecem.

## Atualização ao vivo

- Enquanto o app está aberto nas abas principais, novos check-ins, estornos de carta e cutucadas
  chegam pelo Supabase Realtime e recarregam placar, meta e Status de Hoje automaticamente.
