# DuoFit — Regras de negócio

Documento de referência das regras implementadas. Onde a regra é garantida
pelo banco, o arquivo/objeto SQL está indicado entre parênteses.

## Modalidades

Na **Etapa 1 de 2** do Criar Novo Desafio a pessoa escolhe a modalidade; a **Etapa 2** define as regras:

- **Duelo no Casal** (2 pessoas): uma contra a outra no Placar Competitivo e as duas juntas na Meta Cooperativa. É o que as demais seções descrevem.
- **Duelo entre Casais** (4 pessoas): seu casal contra outro casal, pela maior soma. As diferenças estão na próxima seção.

Enquanto o Duelo entre Casais está em teste, a escolha só aparece no ambiente de desenvolvimento; em produção o formulário abre direto nas regras.

## Duelo entre Casais

- **Criação:** quem cria dá um nome ao casal (até 30 letras) e escolhe cor (coral, turquesa ou azul) e mascotes (capivaras, araras-canindé, tucanos ou veados-campeiros). Casais antigos com onças, ariranhas ou lobos aparecem como araras, tucanos e veados, nessa ordem. Só há um prêmio, o **Prêmio do Duelo**, pago pelo casal que ficar em 2º. Não há Meta Cooperativa.
- **Convites:** só existem depois de tocar em “Criar Desafio e Gerar Convite”. São três: o do parceiro de quem criou, o do casal adversário e, quando ele entra, o do par dele. Cada casal só vê o próprio código.
  - O convite do adversário mostra os dados do desafio (com quem criou) e pede nome, cor e mascotes em “Monte o seu casal”. O que o outro casal escolheu aparece “Em uso” e não pode ser repetido (o banco também recusa).
  - O convite do parceiro diz com quem e em qual casal a pessoa vai jogar (“Fazer dupla com Ana”).
  - Os dois avisam o que cada um vê: os 4 veem nome, foto de perfil, check-ins, pontos, sequência e quem tirou Day Off; só o casal vê litros de água, motivo do Day Off e conquistas; o peso é só da própria pessoa.
- **Sala de espera:** 4 lugares, os códigos que cabem a cada um e o resumo. Quem criou pode cancelar; os outros podem **sair do desafio** (`leave_challenge`) se entraram por engano. O desafio só começa quando os 4 entram.
- **Data de início:** a escolhida. Se a 4ª pessoa entrar depois dela, o desafio começa nesse dia, com a duração completa.
- **Placar:** pontos dos dois (com as sequências) + bônus de Treino em Casal, 1x por dia (`get_team_scoreboard`). Um treino extra na mesma categoria do dia aparece no Diário com “Categoria já pontuada”, mas não soma.
- **Vencedor:** a maior soma. Empate: mais dias em que os dois do casal treinaram. Empate nos dois = empate de verdade.
- **Home:** Placar do Duelo com o meu casal sempre à esquerda, os mascotes puxando a corda, a vantagem (“Seu casal +9”) e de onde vem a soma: um extrato com os pontos de cada um, uma pessoa por linha na ordem das fotos, e embaixo os pontos de bônus de treino junto (“Juntos +5”, ou “+0”; some se o desafio não tem bônus). O casal na frente tem a borda na cor dele; depois o Prêmio do Duelo e o Status de Hoje, com um grupo por casal. Do adversário dá para “Ver treino”, nunca cutucar.
- **Diário:** filtros Todos, Treinos e Meu Casal, com o nome do casal em cada postagem. Dá para reagir aos 3 outros participantes. Dos adversários, a água mostra só “Meta batida!”. Conquistas são só do meu casal.
- **Evolução:** Casais Frente a Frente (pontos, bônus, dias treinados e dias com os dois treinando), Consistência Semanal por casal ou por pessoa e Hidratação só do meu casal.
- **Notificações:** novo check-in só do parceiro; reação, de qualquer participante.
- **Cancelar em andamento:** precisa do “sim” dos dois casais. Qualquer pessoa pede (digitando “cancelar desafio”), o outro casal recebe um push e vê “Concordar e cancelar” em Regras. Quem pediu pode desistir enquanto o outro não responde.
- **Resultado e Histórico:** o casal vencedor, o placar com o detalhe por pessoa, o Prêmio do Duelo e a comparação dos dois casais.

## Dois desafios ao mesmo tempo

- **Limite:** até um desafio de cada modalidade (um Duelo no Casal e um Duelo entre Casais), contando os que ainda esperam gente entrar. O segundo da mesma modalidade é recusado com “Você já participa de um Duelo no Casal em andamento” (migration `20261231030000_two_challenges.sql`).
- **Trocar de desafio:** a pílula da modalidade, com uma seta, aparece no topo da Home, do Diário, de Regras e da Sala de espera e abre **“Seus desafios”**. A escolha vale para o app inteiro e fica guardada no aparelho.
  - Com um desafio só, a janela oferece “Criar ou entrar em um Duelo no Casal” (ou entre Casais). Quem só tem um e não pode criar a outra modalidade não vê a pílula.
  - Um desafio na sala de espera aparece como “Aguardando” e não trava o outro.
  - Criar ou entrar num desafio já abre o novo. Sem escolha feita, abre o que começou primeiro.
  - Tocar numa notificação abre o desafio dela.
  - Se um termina ou é cancelado, o app passa para o outro. A tela de resultado aparece mesmo com outro em andamento.
- **“Vale também em {nome}”** (Novo Check-in, depois de escolher a atividade): publica o mesmo check-in nos dois, com os pontos de cada um. Vem ligada e lembra a última escolha neste aparelho. Entra nos dois ou em nenhum: se um recusar, nada é gravado e o erro diz em qual foi.
  - Desliga e explica o motivo quando não dá: o outro ainda não começou, a categoria não existe lá, a atividade já foi registrada lá hoje, a meta de água de lá é maior, ou o parceiro registrou o mesmo treino lá de outro jeito (individual ou junto).
  - **Treino em Casal** vale como “junto” nos dois se o par for o mesmo; com pares diferentes, entra no outro como individual.
  - Do Duelo no Casal para o Duelo entre Casais, avisa: “O casal adversário também verá a foto e a legenda”.
  - Com o mesmo par nos dois, ele recebe uma notificação só.
- **Day Off:** a chave “Usar também em {nome}” vem ligada, gasta 1 Day Off de cada desafio e mostra quantos restam lá.
- **Peso:** a pesagem vale nos dois (se os dois têm pesagem semanal), e corrigir em um corrige no outro. Com dois desafios, quem se pesou há menos de 7 dias não vê o botão roxo nem recebe o lembrete. Continua privado.
- **Remover check-in:** se ele vale nos dois, a confirmação pergunta: “Remover dos dois” ou “Só deste desafio”.
- **Reações e cutucadas** são de cada desafio. O Livro de Conquistas é um só, da pessoa.

## Desafio e dupla

- No Duelo no Casal, cada desafio tem **exatamente 2 pessoas**. Quem cria é **Coral**; quem entra pelo convite é **Turquesa** (`UNIQUE (challenge_id, color)`).
- Cada pessoa participa de **até um desafio de cada modalidade** por vez (aguardando ou em andamento). Veja “Dois desafios ao mesmo tempo”.
- Fluxo: Login → Lobby → *Criar Novo Desafio* (Setup) → Sala de espera com código/link → parceiro entra → desafio fica `active`.
- O código de convite tem 6 caracteres, sem letras/números ambíguos (`generate_invite_code`). No Lobby, o campo mostra o que foi digitado e avisa embaixo quando há símbolo, espaço ou barra (“O código tem só letras e números”) ou mais de 8 caracteres; o botão Entrar só libera com um código válido. Um “#” no começo é aceito. Colar o link inteiro também funciona: o app usa o código do link e avisa.
- **Entrar pelo convite** (`join_challenge`, migration `20261221000000_security_hardening.sql`): o desafio precisa estar aguardando parceiro, ter só 1 membro e não ter passado da data final. A linha do desafio é travada, então dois convidados ao mesmo tempo não entram os dois. Um trigger em `challenge_members` também recusa um 3º membro, venha de onde vier.
- **Convite que não vale mais:** o link mostra o motivo em vez de “Você recebeu um convite”, logado ou não (`get_invite_status`, liberado sem login e sem nenhum dado pessoal):
  - completo → “Este convite já foi utilizado” (o desafio já está completo);
  - cancelado → “Este desafio foi cancelado”;
  - passou da data final → “Este desafio já terminou”;
  - código que não existe → “Código inválido”;
  - código fora do formato, até com “/” no meio (ex.: `/convite/AB!C/DEF`) → “Código inválido”, mostrando o texto como veio no link, sem consultar o banco.
- **Convite aberto sem login:** a tela de login abre sempre na aba **Entrar** (quem recebe o convite pode já ter conta; “Criar conta” fica ao lado). Depois de entrar, o app volta ao convite **só se ele ainda vale**; convite inválido, completo, cancelado ou encerrado leva ao início, sem repetir o aviso de erro.
- **Prévia do convite** (`/convite/CÓDIGO`, antes de “Entrar no desafio”): nome do desafio, primeiro nome de quem criou, início, duração, meta cooperativa, Prêmio do Vencedor e prêmio da meta (`get_invite_preview`, migrations `20261228000000_invite_preview_details.sql` e `20261229000000_private_avatars_and_invite_preview.sql`). A função só devolve esses metadados, nunca peso, e-mail, fotos ou check-ins, exige login e só responde enquanto o convite está aberto (desafio completo, cancelado ou encerrado não mostra mais nada além do aviso). Sem essa migration, a tela mostra só nome, criador, início e duração.
- Quem já está num desafio da mesma modalidade e abre o convite de outro vê os dados do convite e o aviso “Você já participa de um Duelo no Casal em andamento”, sem o botão de entrar. Convite da outra modalidade funciona normalmente. Abrir o próprio convite leva ao desafio.
- O código de convite fica na **Sala de espera** (copiar/compartilhar) enquanto falta o parceiro. O Perfil só abre com o desafio em andamento, ou seja, com a dupla já completa: lá aparecem a foto e o nome de “Sua dupla” no lugar do código (o convite já foi usado).
- **Data de início:** de hoje em diante (fuso de Brasília). No Setup, uma data passada escolhida ou digitada volta para hoje na hora, com aviso; ao criar, o formulário e o banco (`create_challenge`) também recusam data passada.
- **Imagens dos prêmios:** todo prêmio aparece com uma das 11 imagens do app (Presente, Jantar, Sushi, Pizza, Comida caseira, Café da manhã, Sorvete, Drinks, Spa, Cinema e Viagem), nunca com emoji. Na **recompensa personalizada**, tocar na imagem abre a grade com todas; sem escolha, fica o Presente. O banco continua guardando um emoji (`challenge_rewards.emoji`), que serve só de código da imagem (`rewardArtOf`, `src/constants/rewards.ts`). Prêmios criados quando dava para escolher qualquer emoji ganham a imagem mais parecida: 🍔🌮🍝 viram Jantar, 🍰🍫 viram Sorvete, 🍷🥂🍺 viram Drinks, 🏖️⛺ viram Viagem, 🧖💅 viram Spa, 🍿 vira Cinema e o resto vira Presente.
- O desafio termina quando a data de hoje passa de `end_date` (não há status "finished" gravado).
- Quem criou pode **cancelar** o desafio enquanto ele está na sala de espera (`cancel_challenge`). A confirmação é uma janela do app, com o mascote pensativo e os botões “Não, continuar firme” (em destaque) e “Sim, cancelar”, e não o `confirm` do navegador, que alguns navegadores e apps instalados bloqueiam sem avisar. Ao cancelar, a pessoa volta ao Lobby com o aviso “Desafio cancelado. O código de convite não funciona mais.”.
- A sala de espera tem **Sair da conta** no topo. O desafio continua aguardando o parceiro, e ao entrar de novo a pessoa volta para a sala.
- **Formulário sempre em branco:** o Setup não guarda rascunho. Nome e os dois prêmios começam vazios (o nome tem o exemplo “Ex.: Projeto 60 Dias” só como dica no campo); duração, intensidade da meta, categorias e regras do casal começam nos valores padrão.
- **Resumo no fim do Setup:** início, duração, meta do casal, Prêmio do Vencedor e prêmio da meta, logo acima do botão de criar. A meta do resumo é o mesmo número enviado ao banco (ela muda sozinha quando as categorias, os pontos ou a duração mudam, então o card lá em cima podia mostrar um valor antigo). A meta personalizada é sempre um número inteiro.
- Os erros do Setup aparecem ao tocar em criar e somem assim que o problema é corrigido. Nome, data de início, Prêmio do Vencedor, meta personalizada e prêmio da meta mostram o erro embaixo do próprio campo; só “Ative ao menos uma categoria de treino” fica acima do botão. A tela rola suavemente até o primeiro problema e já deixa o foco nele.
- **Meta personalizada:** “Personalizar meta de pontos” abre um formulário no mesmo padrão da “Nova recompensa” e começa do valor atual. “Adicionar” cria (ou troca) o card “Personalizada”, já marcado; “Cancelar” ou tocar em outro card descarta o que foi digitado. O campo mantém o que foi digitado e avisa na hora, embaixo dele: “A meta precisa ser maior que 0.” (0 ou negativo) e “A meta máxima é 99.999 pontos.” (acima do teto). Sem erro, o limite fica à vista (“De 1 a 99.999 pontos.”). Com o campo vazio ou com erro, “Adicionar” fica desligado. Tentar criar o desafio com uma meta digitada e não adicionada mostra “Toque em “Adicionar” para usar esta meta, ou em “Cancelar”.”
- **Cancelar desafio em andamento** (Regras → último card): **qualquer um dos dois** pode, sem aprovação do parceiro, enquanto o desafio está ativo e não passou da data final (`cancel_active_challenge`).
  - Para evitar engano, a pessoa digita **“cancelar desafio”** numa janela de confirmação (maiúsculas e espaços sobrando não importam). O botão “Sim, cancelar” só libera com o texto certo, e o banco confere o texto de novo. A ação em destaque da janela é “Não, continuar firme”.
  - O desafio vira `cancelled`, com `cancelled_by` e `cancelled_at`. Não há vencedor, prêmio nem tela de resultado; não dá para desfazer. Check-ins e fotos ficam guardados, mas não aparecem mais em lugar nenhum.
  - Os dois voltam ao Lobby (ou ao outro desafio, se tiverem um em andamento) e podem criar ou entrar em outro desafio na hora. O parceiro recebe um push (“❌ Fulano cancelou o desafio”) e, com o app aberto, é levado ao Lobby na hora.
  - Check-in em desafio cancelado é recusado com “Este desafio foi cancelado”.

## Pontuação

> No app, o placar individual (chamado de X1 neste documento e no código) aparece como **Placar Competitivo**; o prêmio dele, como **Prêmio do Vencedor**.

- **Competitivo (X1):** soma dos pontos X1 dos check-ins de cada pessoa (`check_ins.competitive_points`) + **streak** (dias seguidos ativos) (`get_scoreboard`).
- **X1 vale 1 check-in por categoria por dia, por pessoa.** O 1º treino de Força & Academia do dia pontua no X1; um 2º treino da mesma categoria (ex.: Musculação de manhã e Funcional à noite) fica com **0 no X1**, mas soma os pontos inteiros na **Meta do Casal** e aparece no Diário. Categorias diferentes no mesmo dia pontuam cada uma no X1. Meta de Água e Dieta 100% valem 1x por dia cada. Quem decide é o banco (trigger `check_ins_before_insert`, migration `20261225000000_activity_categories.sql`), com uma trava por pessoa e dia para dois check-ins ao mesmo tempo não pontuarem os dois.
- **Aviso antes de publicar:** se a categoria já pontuou hoje, o Novo Check-in mostra “Você já pontuou em [Categoria] hoje no Placar Competitivo. Este check-in vai somar +X pts para a Meta do Casal! 💜”. No Duelo entre Casais, o texto cita o Placar do Duelo e avisa que o check-in não soma mais pontos, só aparece no Diário. Depois de publicar, o aviso é “Check-in publicado! +X pts para a Meta do Casal 💜”, e o card do Diário mostra o selo “Só Meta do Casal” no lugar de “Contabilizado”.
- **Quem vence o X1:** mais pontos. **Empate nos pontos:** vence quem teve o **maior melhor streak** do desafio. Empate nos dois = empate de verdade, e o prêmio do X1 fica para a revanche (`src/lib/standings.ts`, usado na tela de resultado, no Histórico e no aviso de último dia).
- **Card na Home (Placar Competitivo):** você sempre à esquerda e o parceiro à direita, cada um na sua cor (coral para quem criou o desafio, turquesa para quem entrou). Cada lado tem foto com anel, nome, pontos e streak (“🔥 3d”); no meio, o VS dourado. Ao lado do título, quem lidera e a vantagem, em texto com ícone de coroa na cor da pessoa (“Você +2” ou “Ana +2”, sem pílula e sem “pts”, no mesmo estilo do “✓ No ritmo” da Meta Cooperativa) ou “Empate” em cinza. O título nunca quebra linha: se faltar espaço, o nome do parceiro encurta com reticências. Quem lidera ganha uma coroa 👑 e um brilho dourado atrás da foto.
  - **Cabo de guerra** na base do card: a barra é dividida nas cores dos dois e o nó dourado marca a parte de cada um. 50/50 no empate (inclusive 0 a 0); senão, a sua parte é `seus pontos ÷ total`, limitada entre **15% e 85%** para ninguém sumir da barra. A capivara de quem lidera dá puxões curtos na corda (desligado com “reduzir movimento”).
- **Cooperativo:** soma dos pontos de **todos** os check-ins dos dois (inclusive os extras que ficaram com 0 no X1) + bônus de Treino Junto, rumo à meta definida no Setup (`get_coop_progress`).
- **Bônus de Treino Junto:** vale **1 vez por dia para o casal**, mesmo que os dois marquem o toggle. Só entra na barra cooperativa.
- **Treino junto vale para os dois** (migration `20261226000000_together_counts_for_both.sql`): quem publica um treino com **Treinamos juntos hoje?** já registra o treino do parceiro. O banco cria na hora o check-in do parceiro (`check_ins.source_check_in_id` = check-in original), com a mesma categoria, modalidade, foto e esforço:
  - **Placar Competitivo:** o parceiro pontua pelas regras do dia dele; se ele já tinha pontuado na categoria hoje, a cópia vale 0 no placar e soma na Meta do Casal.
  - **Meta do Casal:** pontos dos dois + bônus de Treino Junto (1x por dia), o mesmo total de quando cada um publicava o seu.
  - **Sequência e Day Off:** conta como treino do parceiro (mantém a sequência e devolve o Day Off do dia, se ele tinha usado um).
  - O parceiro passa a ver a modalidade como feita hoje e não publica outra foto ou legenda para ela. Se ele já tinha registrado a modalidade, não há cópia.
  - O app não consegue criar uma cópia por conta própria (o banco só aceita a que vem do trigger), e os dois dias ficam travados na mesma ordem para dois treinos juntos publicados ao mesmo tempo não se atrapalharem.
  - No toggle aparece “Vale para {parceiro} também”, e ao publicar, “Treino de vocês dois publicado! 🤝”. Check-ins antigos não mudam.
- **Treino Junto consistente:** a mesma **modalidade**, no mesmo dia, não pode ser “solo” para um e “junto” para o outro. Ex.: se um fez Pilates sozinho, o outro não pode marcar Pilates junto depois (Yoga junto continua liberado). Se o parceiro já registrou a modalidade, o toggle **Treinamos juntos hoje?** fica travado no valor dele (desligado se ele treinou sozinho, ligado se marcou junto), com um aviso explicando. O banco recusa a combinação oposta, inclusive se os dois publicarem ao mesmo tempo (`check_ins_before_insert`, migrations `20261217000000_together_consistency.sql` e `20261225000000_activity_categories.sql`).
- Os pontos de cada check-in são copiados da categoria **no servidor**, e o X1 também é calculado lá (o cliente não consegue enviar outro valor).

## Meta Cooperativa

**Definição no Setup** (`src/lib/coopGoal.ts`):
- **Dia ativo de uma pessoa** = a categoria de treino ativa que vale mais pontos (um treino por dia) + os hábitos diários ativos (Meta de Água e Dieta 100%).
- **Potencial do casal** = dia ativo × 2 pessoas × dias do desafio. O bônus de Treino Junto fica de fora: é uma ajuda extra para bater a meta.
- **Intensidades:** Leve 50% (~3 a 4 dias ativos/sem), **Equilibrado 70% (padrão)** (~5 dias/sem), Intenso 85% (~6 dias/sem).
- **Arredondamento:** de 10 em 10 a partir de 100 pts; abaixo disso, de 5 em 5 (mínimo 5, máximo 99.999).
- Exemplo com as categorias padrão (dia ativo = 2 + 1 + 0,5 = 3,5 pts) em 60 dias: Leve 210, Equilibrado 290, Intenso 360.
- Os cartões se recalculam ao mudar a duração ou os pontos/categorias. **Personalizar meta de pontos** adiciona o card “Personalizada”, com o número digitado, que não muda mais sozinho; tocar numa intensidade volta para o cálculo automático, e o card continua ali para escolher de novo. O banco guarda só a meta final (`coop_goal_pts`).

**Card na Home:**
- Pontos do casal e meta, percentual concluído e **ritmo**: compara os pontos com o esperado para os dias que já terminaram (hoje ainda não conta). Em dia → “No ritmo”; atrás → “Ritmo: X pts/dia” (pontos por dia que o casal precisa somar; sem til, para não parecer número negativo); meta batida → “Meta batida” (nunca “0 pts/dia”), contando de hoje até o último dia.
- **Barra em 3 fatias:** pontos de cada parceiro (na cor dele) e bônus de Treino Junto (roxo), com legenda de nome e valor. Fatia com pontos tem largura mínima visível; passando de 100%, as fatias viram proporções do total e a barra fica cheia.
- **Marcos** em 25%, 50% e 75% (pontos abaixo da barra, acendem quando ultrapassados) e o **prêmio na linha de chegada**, que ganha destaque quando a meta é batida. A mesma barra aparece na tela de resultado.
- **Reta final e meta batida:** de 80% até antes de 100%, aparece o selo “Quase lá!” (com ícone de troféu) ao lado do percentual. Com 100% ou mais, o topo do card mostra a dupla de mascotes comemorando, “Vocês conseguiram! Meta cooperativa batida! 🏆” e o prêmio do casal (“Hora de aproveitar: …”). A tela de resultado repete essa comemoração quando a meta foi batida.

## Regras & Inventário

- Tela só de consulta (as regras são definidas no Setup e não mudam durante o desafio).
- **Prêmios em jogo:** o do X1 (“quem perde paga”, com o critério de desempate) e o cooperativo, com a meta em pontos.
- **Days Off:** saldo de cada um, um escudo por Day Off (com mais de 5, um escudo e “7/10”). O saldo vem de `get_scoreboard` e já considera estornos. Se o desafio tem 0 Days Off, a tela avisa.
- **Pontos do Desafio:** as categorias e hábitos ativos, cada um na sua cor, com um detalhe curto (duas modalidades de exemplo, “Ao bater a sua meta”, “Foto/Print”), mais o Bônus Treino Junto (só aparece se o bônus for maior que 0). O “1x por dia” vale para todas e fica no título. O rodapé diz que treino pede foto na hora e o que acontece ao repetir a categoria no dia.
- Desafios criados antes das categorias continuam mostrando as atividades antigas, como eram.

## Categorias e check-in

**Setup → “3. Definir pontos das categorias”** (dados em `src/constants/activityCatalog.ts`):
- **Categorias de Treino** (coral), cada uma com toggle, pontos e o link “Ver atividades” (sem lista de exemplos no card). Todas começam ativas, com 2 pts:
  - **Força & Academia:** Musculação, Crossfit, Funcional, Calistenia, Treino em Casa.
  - **Cardio & Rua:** Corrida, Caminhada, Bike, Natação, Spinning, Elíptico, Pular Corda.
  - **Esportes:** Futebol, Vôlei, Basquete, Tênis, Beach Tennis, Lutas, Dança, Escalada.
  - **Corpo & Mente:** Pilates, Yoga, Mobilidade/Alongamento, Meditação.
- **Hábitos Diários:** **Meta de Água** (card azul, +0,5 pt, garrafinhas, sem foto) e **Dieta 100%** (card verde, +1 pt, Foto/Print). Ícone, interruptor e botões de pontos acompanham a cor do card. Os dois começam ativos e podem ser desligados. As mesmas cores aparecem no Novo Check-in e nas Regras.
- **Ver atividades:** cada categoria de treino tem esse link, que abre a lista completa das suas modalidades (só consulta). Aparece também com a categoria desativada, para ajudar a decidir se vale ativá-la.
- Toda modalidade de uma categoria ativa fica disponível no check-in (não há mais limite de 12 atividades). É preciso **ao menos uma categoria de treino** ativa; o Setup e o banco (`create_challenge`) recusam sem ela.
- **Pontos:** de **0,5 a 100**, de 0,5 em 0,5, no Setup. O banco garante a mesma regra (`activities_points_range`). O bônus de Treino Junto vai até 100 (`challenges_together_bonus_range`).
- **O que não muda:** a comprovação de cada categoria é fixa (treinos: Foto na hora; Dieta: Foto/Print; Água: sem foto), e os pontos **só podem ser definidos na criação**. Depois de criado, nada disso pode ser alterado: o banco ignora nome, ícone e comprovação enviados pelo app (usa os da categoria) e não tem permissão de UPDATE em `activities`.
- Cada categoria aparece no máximo uma vez por desafio (`activities_one_category_per_challenge`).
- Meditação passou para Corpo & Mente (conta como treino). Sono e Sem Álcool/Sem Açúcar não existem mais.

**Novo Check-in:**
- **Mais frequentes:** até 4 atalhos com as modalidades que a pessoa mais registrou no desafio (empate: a mais recente). Some enquanto não há histórico. Modalidade já feita hoje aparece travada com ✓.
- **Hábitos Diários:** cards de Água e Dieta, com “Feito hoje” quando já registrados.
- **Categorias de Treino:** cards coral com o selo **“✓ Contabilizado hoje”** quando a categoria já pontuou no placar. O toque abre a lista de modalidades da categoria, com busca (sem diferença de acentos e maiúsculas) e **“Outra atividade”** para digitar uma modalidade que não está na lista (até 40 caracteres).
- **Depois de escolher:** a lista (Mais frequentes, Hábitos, Categorias) e o Day Off somem; fica só o card da atividade escolhida, com a categoria, os pontos e o botão **“Trocar”** (volta para a lista e descarta a foto e o “junto” da escolha anterior). Embaixo aparecem só Treinamos juntos (com as fotos do casal, a de quem registra por cima), Comprovação, Nível de esforço e Legenda (ou as garrafinhas, na Meta de Água).
- **Sem repetir modalidade:** cada modalidade 1x por dia por pessoa, comparando sem acentos e maiúsculas (“Musculação” = “musculação”). As já feitas aparecem travadas. O banco garante (índice único `check_ins_one_modality_per_day`).
- **Água e Dieta:** 1x por dia cada.
- O check-in grava a categoria (`activity_id`), a modalidade (`modality_name`), os pontos da Meta do Casal (`points`) e os do X1 (`competitive_points`). O Diário, o push do parceiro, a modalidade favorita da Evolução e a conquista Polivalente usam a modalidade.
- **Desafios antigos** (criados antes das categorias): continuam como eram. Cada atividade é escolhida direto, vale 1x por dia e pontua igual no X1 e na meta. A migration copiou o nome da atividade para `modality_name` nos check-ins antigos.
- **Comprovação:**
  - `live_photo` (“Foto na hora”): input com `capture` para abrir a câmera direto.
  - `photo_or_print` (“Foto/Print”): permite escolher da galeria.
  - `none`: sem foto.
  - Categorias com comprovação exigem foto (trigger `check_ins_before_insert`), exceto a Meta de Água, que não tem foto.
- Fotos são **comprimidas no navegador** (JPEG, até ~250 KB, máx. 1200 px; fotos enviadas antes desta mudança continuam com até 1600 px) antes do upload, num Web Worker servido pelo próprio app (`src/lib/image.ts`).
- Fotos de check-in e de perfil são sempre redesenhadas e salvas de novo como JPEG, o que **apaga os dados EXIF** (localização GPS, modelo do aparelho). Os buckets aceitam só JPEG, PNG e WebP, até 3 MB no check-in e 1 MB no avatar, e o upload do check-in confere a extensão do arquivo (migration `20261221000000_security_hardening.sql`).
- **Fechar o check-in pela metade:** se já há modalidade, foto ou texto, o app pergunta “Descartar check-in?” antes de sair.
- O check-in tem legenda curta (até 280 caracteres, com contador “0/280” que avisa quando o limite é atingido) e, **só em atividades que contam como treino**, nível de esforço (1–5). Nos hábitos (Dieta, Água) o seletor não aparece, o esforço é gravado como `null` (o trigger garante, mesmo que o app mande um valor) e o card do Feed não mostra as bolinhas (`check_ins_shape`, migration `20261218000000_effort_only_workouts.sql`).
- **Medidor de esforço:** rampa de 5 barras na cor de quem registra, marcada tocando numa barra ou arrastando o dedo na horizontal (setas do teclado também funcionam). Níveis: 1 Leve, 2 Moderado, 3 Puxado (padrão), 4 Intenso, 5 Máximo, cada um com uma frase curta de referência (`src/features/checkin/effortRamp.ts`).
- A data do check-in é sempre **hoje, no fuso do desafio** (`America/Sao_Paulo`). Não existe registro retroativo. Se o app ficar aberto durante a meia-noite, as telas passam para o novo dia sozinhas (em até 1 minuto, ou na hora ao voltar para o app).
- Check-in só é aceito com o desafio `active` e entre a data de início e a data final.
- **Check-in publicado é definitivo:** não pode ser editado nem apagado (nesta versão).

## Meta de Água (garrafinhas)

- **Qual atividade é a de água:** a que usa o ícone de **gota** (`droplet`). O banco calcula isso sozinho (`activities.is_water`, coluna gerada), então já vale para desafios criados antes. Nos desafios novos é o hábito **Meta de Água** do Setup (ativo por padrão).
- **Só uma Meta de Água por desafio:** o banco garante (índice único `activities_one_water_per_challenge`).
- **Meta de cada pessoa = pesagem semanal:** último peso registrado no desafio **× 35 ml**, arredondado para os 500 ml mais próximos e limitado a **1 a 6 L** (ex.: 72 kg → 2,5 L; 50 kg → 2,0 L). Ninguém escolhe a meta à mão.
  - **Sem pesagem registrada:** meta padrão de **2,0 L**.
  - **Desafio sem pesagem semanal:** meta fixa de **2,0 L** para os dois.
  - A meta acompanha o peso: nova pesagem (ou correção na mesma semana) muda a meta dali em diante. Check-ins já publicados não mudam.
  - O peso continua privado (RLS de `weight_logs`). A conta fica numa função interna do banco (`water_goal_ml`) que o app não pode chamar, para ninguém deduzir a faixa de peso do parceiro; o app faz a mesma conta só com as próprias pesagens (`src/constants/water.ts`).
- **Perfil & Ajustes → “Metas pessoais”:** dois cards, um para a água e outro para o peso, que mudam conforme o caso.
  - **Água** (só se o desafio tem a Meta de Água). Sem nenhuma pesagem: “Definir Meta de Água”, a meta padrão de 2,0 L e o botão “Definir meta de água”, que abre a pesagem, porque a meta vem do peso. Com pesagem: “Sua Meta de Água”, a meta atual e a semana que a definiu (se falta a desta semana, convida a atualizar), sem botão. Desafio sem pesagem semanal: a meta padrão, igual para todos.
  - **Peso** (só se o desafio tem pesagem semanal e não acabou). Sem o peso da semana: “Registrar Peso Semanal”, o último registro e o botão “Registrar peso”. Com ele: “Seu Peso da Semana”, o peso, o anterior e “Editar peso”. Respeita o olho de “esconder peso” da Evolução.
  - Os botões abrem o modal **Peso da semana N** ali mesmo (`/perfil?peso=1`).
- **Modal “Peso da semana N”:** o mesmo na Home (botão roxo, com “Ignorar peso desta semana”), no Perfil e na Evolução. Mostra o último registro de uma semana anterior e, se o desafio tem a Meta de Água, a meta que o peso digitado vai dar, antes de salvar. Enquanto não há um peso válido: “Digite o peso para calcular automaticamente”, com uma gota que enche e esvazia; depois ela fica cheia e parada.
- **Escala de garrafinhas no check-in:** cada garrafa vale **500 ml**; são (meta ÷ 500) garrafas + **2 garrafas bônus tracejadas**, para registrar o que passou da meta. Com mais de 6 garrafas, a escala quebra em 2 fileiras.
  - **Toque** numa garrafa enche até ela; tocar na última cheia esvazia só ela. **Arrastar** o dedo enche/esvazia em sequência, inclusive passando de uma fileira para a outra. O arraste não rola a página (`touch-action: none` só na fileira de garrafas); fora dela a tela rola normal. Teclado: Tab + Enter/Espaço.
  - Resumo no topo: “2,5 L / 2,5 L · 100%” e barra de progresso.
  - Quem está na meta padrão num desafio com pesagem vê o atalho “Meta padrão de 2,0 L • Registre seu peso para personalizar” (abre a pesagem).
  - **Rascunho do dia:** as garrafas marcadas ficam salvas no aparelho (localStorage, por desafio e pessoa) até publicar. Dá para marcar ao longo do dia e voltar depois. Quando o dia vira (fuso do desafio), recomeça do zero. Depois de publicar, o rascunho é apagado.
- **100% ou nada:** só dá para publicar quando o total chega na meta. Antes disso o botão fica travado com “Faltam X,X L para bater sua meta e pontuar hoje” (ícone de gota, sem emoji); ao bater, vira “Bati minha meta de água! (+X pts)”. O banco confere de novo no trigger `check_ins_before_insert`: check-in de água sem `water_ml` ou abaixo da meta é recusado com “Bata sua meta de água (X,X L) para registrar o check-in”. Os pontos são os da atividade (não há ponto parcial nem extra por passar da meta).
- **Sem foto:** o check-in de água não tem a seção Comprovação, e o banco descarta qualquer foto enviada (`photo_path = null`). Nas outras atividades o banco grava `water_ml = null`, mesmo que o app mande um valor; no Day Off também. Quanto pode ser gravado: 500 ml a 10 L (`check_ins_water_range`).
- **Feed:** card compacto com a ilustração da garrafa numa caixa que se enche de água quando aparece na tela, “Meta de Água batida!” e, embaixo, “2,5 L bebidos” (os litros só para o casal); legenda se houver; reações normais.
- **Evolução:** o card “Hidratação no Desafio” só aparece se o desafio tem a Meta de Água ativa. Mostra, para cada um: total de litros no desafio, média por dia (total ÷ dias do desafio já corridos, contando hoje) e dias com meta batida (cada check-in de água = 1 dia). Embaixo, gráfico de barras dos **últimos 7 dias** (litros por dia, casal lado a lado nas cores de cada um), com tooltip e “Ver em tabela”.
- Migration: `20261223000000_water_goal.sql`. Enquanto ela não for aplicada, o app segue funcionando como antes (a água volta a ser um check-in comum com foto).

## “Conta como treino”

Todas as modalidades das 4 Categorias de Treino (e, nos desafios antigos, as atividades marcadas como treino):
- pedem o **nível de esforço**;
- mantêm o **streak**;
- **estornam** o Day Off do dia;
- permitem o toggle **Treinamos juntos hoje?**;
- contam para “Ana já treinou hoje” e para a Consistência Semanal.

Os Hábitos Diários (Meta de Água e Dieta 100%) somam pontos, mas não fazem nada disso.

## Sem VAR — reações

- Não existe aprovação nem contestação: o check-in publicado já conta os pontos na hora.
- O parceiro reage com 🔥 👏 💪 ❤️ (não dá para reagir ao próprio check-in). Cada emoji liga/desliga; dá para usar mais de um.
- No próprio check-in a pessoa vê as reações recebidas (“🔥 Ana reagiu”).
- Cards de Day Off não recebem reações.

## Diário → Feed

- Todos os check-ins do casal, do mais recente para o mais antigo, 10 por vez (“Carregar mais”).
- **Treino junto = um card só**, rosa claro com borda e base em rosa escuro, diferente do card branco dos treinos solo e do roxo do Day Off. No topo aparecem as fotos dos dois, sobrepostas, com a de quem fez o check-in por cima (no Duelo entre Casais, sempre o par do mesmo casal). Textos e pontos seguem as cores dos outros cards; o ícone da modalidade e as bolinhas de esforço ficam rosa. Quando o card aparece na tela, coraçõezinhos rosa sobem por ele uma vez: os pequenos somem no caminho e os dois maiores param cruzados no centro do topo; com “reduzir movimento”, já aparecem parados. O selo 3D **Treino em Casal** (`src/assets/brand/selo-treino-casal.webp`) sai do canto superior direito da foto; sem foto, fica ao lado da modalidade. A cópia do parceiro não aparece. Ele entra nos filtros Meus e Parceiro dos dois.
- Filtros: Todos, Treinos (só treinos, de todo mundo: sem água, dieta, Day Off nem conquistas), Meus, Parceiro e Treinos Juntos (check-ins com “Treinamos juntos hoje?”). O filtro fica na URL (`/diario?filtro=parceiro`), e o botão “Ver treino” do Status de Hoje (Home) abre no filtro da pessoa e rola até a postagem (`&post=<id>`). No Treino em Casal, vai para o card único dos dois. No “voltar”, o Diário fica onde a pessoa estava.
- As fotos ficam num bucket privado; o Feed gera links temporários (1 h), guardados em memória para não pedir de novo a cada recarga. Depois da 1ª vez, a foto fica guardada no aparelho (service worker) e abre na hora, mesmo com um link novo. Ao sair da conta, as fotos guardadas são apagadas.
- Cada card mostra a **modalidade** e a categoria (ex.: “Funcional · Força & Academia”). Extra que ficou com 0 no X1 leva o selo roxo “Só Meta do Casal”; os demais, “Contabilizado”.
- Day Off estornado aparece no Feed como “Estornado: treinou no mesmo dia”.
- Check-in de água aparece como card compacto com os litros (veja Meta de Água).
- **Remover check-in** (estilo GymRats): no meu próprio check-in de atividade (treino ou hábito), com o desafio em andamento, aparece um botão discreto de 3 pontos (**⋮**) no canto do cabeçalho, ao lado dos pontos, que abre o menu com **“Remover check-in”** (lixeira, em vermelho). O menu fecha ao tocar fora, com Esc ou ao rolar. Nunca no check-in do parceiro, no Day Off ou com o desafio encerrado. Abre a confirmação “Remover check-in?” avisando que é permanente e que pontos, Meta Cooperativa, sequência e conquistas se atualizam sozinhos; botões **“Cancelar”** e **“Sim, remover”** (vermelho, com carregamento e trava contra duplo toque). Ao remover: as reações somem junto, a foto sai do Storage, o card some do Feed e aparece no topo da tela o aviso “Check-in removido”; placar, Meta Cooperativa, Status de Hoje, Evolução e conquistas recarregam (no aparelho do parceiro também, pelo Realtime).
  - Se o removido era o que valia no X1 do dia, o próximo da mesma categoria no dia passa a valer.
  - Se era o único treino do dia e havia um Day Off estornado, o Day Off volta a valer.
  - **Treino em Casal:** o treino do parceiro continua (vira treino individual dele, sem a foto) e o bônus de treino junto daquele dia sai da Meta Cooperativa. Nenhum check-in do parceiro é apagado.
  - Feito pela RPC `delete_check_in` (migration `20261230000000_delete_own_check_in.sql`); o DELETE direto na tabela continua bloqueado.
- **Conquistas no Feed:** cada conquista desbloqueada vira uma postagem, na ordem em que aconteceu (data de desbloqueio), entre os check-ins. Mostra quem desbloqueou (“Você desbloqueou”, “Maria desbloqueou” ou “Conquista do casal”, com os dois avatares), a medalha, o nome, a frase da conquista e o botão **“Ver no Livro de Conquistas”**. O fundo usa a cor de apoio da medalha.
  - Do casal e de duelo: uma postagem. Individuais: uma para cada pessoa que desbloqueou (Disciplina na Balança, só para o dono).
  - Só entram as que saíram **durante o desafio da tela**. As medalhas ganhas antes ficam só no Livro. Ganhar de novo em outro desafio gera uma postagem nova.
  - Filtros: Meus e Parceiro mostram as da pessoa + as do casal; Treinos Juntos, só as do casal; Treinos, nenhuma.
  - As postagens saem da mesma consulta do Livro (`get_achievement_book`). Enquanto há check-ins para carregar, só aparecem as conquistas até o check-in mais antigo já carregado; as outras entram com o “Carregar mais”.

## Livro de Conquistas

- Botão flutuante com o livro no canto inferior direito do **Diário** (acima da navegação), com o selo do contador (ex.: `4/28`). Abre o álbum em tela quase cheia; o estado fica na URL (`/diario?livro=1`).
- **28 conquistas em 3 seções:** Conquistas do Casal (7), Conquistas de Duelo (6) e Individuais (15). O contador soma as do casal, as de duelo e as **minhas**; no detalhe de uma individual aparecem você e o parceiro.
- **A medalha é da pessoa, para sempre:** vale em qualquer desafio e com qualquer parceiro, e continua lá mesmo que o check-in que a liberou seja removido ou o desafio seja cancelado.
- **Contador de repetições:** ganhar de novo em **outro** desafio (no máximo uma vez por desafio) soma no selo roxo da medalha: `×2`, `×3`… As vitórias de duelo contam uma por duelo. O mesmo treino publicado nos dois desafios conta uma vez.
- **Só se ganha uma vez:** Primeiro Passo e Clube dos 50 (por pessoa); Primeiro Treino Juntos, Estreia na Arena e Rivalidade Saudável (por casal: com outro parceiro, valem de novo).
- **O progresso é do desafio na tela** e recomeça a cada um, menos o das de duelo e o do Clube dos 50, que somam todos. Se a medalha já é sua e repete, o detalhe mostra “Ganhar de novo neste desafio” com a barra.
- **Outro parceiro:** as do casal que ganhei continuam no meu Livro, e o parceiro atual não as vê. Ele vê só as minhas individuais (menos a Disciplina na Balança).
- **O Livro mostra sempre as 28.** As que o desafio da tela não disputa aparecem como “Em outros desafios”: Meta Batida no Duelo entre Casais, Tanque Cheio sem a categoria Água, Disciplina na Balança sem pesagem semanal.
- **Como é gravado:** `get_achievements` calcula o progresso do desafio, e ao abrir o app ou publicar um check-in o banco grava o que ficou pronto em `user_achievements`, com a data em que a meta foi atingida. Vale para os dois do casal, mesmo que só um abra o app.

| Conquista | Tipo | Regra |
|---|---|---|
| Primeiro Treino Juntos | Casal | 1º check-in com “Treinamos juntos hoje?” |
| Sintonia Fina | Casal | 7 dias em que **os dois** registraram treino |
| Cutucada Eficaz | Casal | quem foi cutucado registra um treino no mesmo dia, **depois** da cutucada |
| Meta Batida | Casal | total da Meta Cooperativa (pontos + bônus) ≥ meta |
| Grudados no Ritmo | Casal | 30 dias **seguidos** em que os dois registraram treino (na Sintonia Fina os dias não precisam ser seguidos) |
| Final de Semana a Dois | Casal | os dois treinam no sábado **e** no domingo do mesmo fim de semana |
| Salva-Vidas | Casal | o treino que completa a dupla do dia (o 1º do segundo a treinar) sai às **21h ou depois** |
| Estreia na Arena | Duelo | 1º check-in de um dos dois em um Duelo entre Casais (sai na hora, sem esperar o fim) |
| Vitória na Arena | Duelo | 1ª vitória (vale a decidida no desempate por dias juntos; empate não é vitória) |
| Virada Épica | Duelo | vencer depois de **fechar uma semana** do duelo (7º dia, 14º…) atrás no placar acumulado. Duelo de até 7 dias não tem virada |
| No Limite | Duelo | vencer por **menos de 10 pontos** (inclui a vitória no desempate) |
| Invictos | Duelo | vencer com os dois treinando em **todos** os dias do duelo |
| Rivalidade Saudável | Duelo | 3 duelos concluídos, com qualquer resultado |
| Primeiro Passo | Individual | 1º check-in de atividade |
| Fogo no Parquinho | Individual | sequência de 7 dias (mesma regra do streak: treino ou Day Off) |
| Imparável | Individual | sequência de 30 dias |
| Descanso Merecido | Individual | usou um Day Off (mesmo que depois tenha sido estornado) |
| Modo Fera | Individual | 5 treinos com esforço 5 |
| Polivalente | Individual | 3 modalidades de **treino** diferentes (pela modalidade escolhida: Musculação e Funcional contam como 2, mesmo sendo da mesma categoria) |
| Madrugador | Individual | treino registrado entre **4h e 7h** no fuso do desafio (antes das 4h é “treino da noite”) |
| Foco Total | Individual | 10 check-ins de Hábitos Diários (Água e Dieta) |
| Coruja da Academia | Individual | treino registrado das **20h às 3h59** (completa o Madrugador, que começa às 4h) |
| Dobradinha | Individual | 2 treinos no mesmo dia |
| Tanque Cheio | Individual | Meta de Água batida por 7 dias seguidos |
| Disciplina na Balança | Individual, **privada** | peso registrado por 4 semanas seguidas do desafio |
| Fim de Semana Ativo | Individual | treino no sábado **e** no domingo do mesmo fim de semana |
| Clube dos 50 | Individual | 50 treinos somando todos os desafios (o mesmo treino publicado em dois desafios conta uma vez) |
| De Volta ao Jogo | Individual | check-in depois de 5 dias inteiros sem nenhum check-in no desafio (Day Off não é check-in) |

- **Dia e hora** são sempre os do fuso do desafio (função `local_moment`). Day Off não conta como treino em nenhuma das conquistas de dupla.
- **Duelo concluído** = o prazo acabou sem cancelamento. As conquistas de duelo saem à meia-noite do dia seguinte ao último, menos a Estreia na Arena. Só contam os duelos em que você e o parceiro atual estavam no mesmo casal. Cutucar adversários não vale nada aqui.
- **Disciplina na Balança é só do dono:** o banco nunca devolve a do parceiro, ela não vira postagem no Feed dele, não tem botão de compartilhar e o detalhe avisa “Só você vê esta conquista”. Conta apenas a semana do registro, nunca os quilos.
- **Clube dos 50 do parceiro:** só entram na conta os treinos dos desafios que vocês dividem.

- Cada conquista tem a sua medalha 3D. **Bloqueada:** a mesma medalha em cinza e apagada, com mini barra de progresso (ex.: `3/7`). Nas sequências, o progresso é a sequência **atual**.
- **Desbloqueada:** medalha colorida e “Desbloqueado em 14/12” (a 1ª vez; de outro ano, `14/12/25`). Com repetição, o detalhe diz “Ganha 2 vezes, a última em…”.
- Tocar numa medalha abre o detalhe com a frase motivacional e a situação de cada um. Desbloqueada: confete leve e a medalha entra com um “pulinho”. Bloqueada: “Como desbloquear: …” e a barra de progresso (ex.: “3 de 7 dias”).
- **Comemoração:** quando surge uma conquista nova (minha ou do casal), aparece “Conquista Desbloqueada! 🏆” com confete e a dupla de capivaras, em qualquer aba. Com várias, uma por vez (“Próxima”). Na repetição, “Ganha pela 2ª vez!”. As já comemoradas ficam marcadas no banco (`seen_at`): a festa acontece uma vez só, em qualquer aparelho. O histórico anterior a esta regra entrou em silêncio.

## Day Off

> No app o nome é só **Day Off** (plural **Days Off**). No banco os nomes
> antigos continuam (`immunity_cards_per_person`, `cards_left`).

- Quantidade por pessoa definida no Setup (0 a 10).
- **Uso sempre manual.** O app nunca ativa um Day Off sozinho.
- Efeito: protege o streak do dia, soma 0 pontos, sem foto/esforço, motivo opcional. Gera card compacto no Feed.
- Não dá para usar se já treinou no dia, nem se o saldo acabou. Máximo 1 por dia.
- **Estorno automático:** se a pessoa usar o Day Off e depois fizer um check-in de treino no mesmo dia, ele volta ao saldo (trigger `refund_day_off_on_workout`).
- Saldo = Days Off do Setup − Days Off usados e não estornados (nada de contador que possa dessincronizar).

## Streak

- Dia ativo = dia com check-in de treino **ou** com Day Off não estornado.
- Streak atual = sequência de dias ativos que termina **hoje ou ontem** (hoje ainda dá tempo de treinar).
- Maior sequência = maior bloco de dias ativos seguidos.

## Peso e evolução

- Pesagem semanal opcional (ligada no Setup). Uma por semana (S1, S2… a partir do início); pode corrigir na mesma semana.
- **O peso é privado:** só a própria pessoa vê o seu (RLS em `weight_logs`).
- **Botão roxo na Home:** botão redondo roxo com uma balança, no canto inferior direito (mesmo tamanho do botão do Livro de Conquistas), aparece só quando: o desafio tem pesagem semanal, o interruptor “Lembrete semanal de pesagem” do Perfil está ligado, o desafio está em andamento, falta o peso da **semana do desafio** atual (S1 começa no dia do início, como o push de lembrete — não é semana de segunda a domingo) e a semana não foi ignorada neste aparelho. Abre “Peso da semana”, que explica que os pesos de cada semana montam um **índice de evolução** pessoal (a linha de peso da Evolução) e ajustam a meta de água, com o aviso “Só você vê o seu peso” (cadeado: peso e índice só para você), campo que aceita vírgula ou ponto (20 a 400 kg, erro na hora), **“Salvar peso”** (roxo) e **“Ignorar peso desta semana”** (texto discreto). Depois de salvar ou ignorar, o botão some até a semana seguinte; salvar também atualiza a meta de água. O “ignorar” fica guardado no aparelho e é apagado ao sair da conta.
- Banner “Pesagem semanal” aparece enquanto o peso da semana atual não foi registrado; depois vira “registrado · Editar”. Não aparece depois que o desafio termina. A pesagem também define a meta de água (veja Meta de Água); o link `/diario?aba=evolucao&peso=1` abre a folha de peso direto.
- Gráfico de peso só com a linha da própria pessoa, na cor dela. O botão de olho esconde os valores (preferência lembrada no aparelho).
- Consistência Semanal: dias com treino por semana, casal lado a lado, nas últimas 4 semanas. Cada pessoa mantém sempre a sua cor.
- Hidratação no Desafio (só com Meta de Água no desafio): veja Meta de Água.
- Grid 2x2: Total de Treinos Juntos (dias com bônus), Maior Sequência (a maior entre os dois), Atividade Favorita (mais registrada pelo casal) e Total de Check-ins (sem contar Day Off).

## Cutucada

- Na Home, o card **Status de Hoje** tem duas linhas espelhadas, com a mesma estrutura e altura: o parceiro em cima e eu embaixo. Cada linha mostra a foto de perfil (ou as iniciais) com um selo de status no canto (✓ verde quando já treinou, relógio cinza quando ainda não, escudo roxo no Day Off), o primeiro nome (cortado com reticências se for longo; o meu com “(Você)”) e um subtítulo:
  - já treinou: “Treinou hoje às 07:45”, em verde (horário do 1º treino, no fuso do desafio); com mais de um treino no dia, a contagem: “2 treinos hoje · 07:45”. Em telas com menos de 375px o “hoje” sai, para o horário caber;
  - ainda não treinou: “Ainda não treinou”;
  - de Day Off: “De Day Off hoje”.
- O botão compacto à direita segue a hierarquia: o meu é o destaque, o do parceiro é neutro (branco), e nenhum leva emoji.
  - Parceiro treinou: **Ver treino** (abre o Diário direto na postagem desse treino, a do horário mostrado, que acende um anel por um instante).
  - Parceiro não treinou: **Cutucar** (1 por dia, só com o desafio em andamento, respeitando a preferência “Permitir cutucadas”). Depois de cutucar vira “✓ Cutucada enviada” (texto neutro, vale para qualquer pessoa). Se ele desativou as cutucadas, aparece só o aviso “Cutucadas desativadas”.
  - Parceiro de Day Off: sem botão.
  - Eu não treinei: **Fazer check-in** (coral cheio). Já treinei: **+ Registrar** (coral claro). De Day Off: **Treinar** (coral claro; o Day Off volta para o saldo).
- No Duelo entre Casais, cada grupo tem um título com os mascotes: “Seu casal · Casal {nome} (Você)” e “Casal adversário · Casal {nome}” (se o nome já começa com “Casal”, não repete).
- Quem recebe vê o aviso “Fulano te cutucou!” no topo da Home até dispensar (marca como vista).
- Quem recebe também ganha uma **notificação push** (se ativou o push no aparelho). Com o app aberto, o aviso aparece ao vivo (Realtime).

## Navegação e avisos

- **Rota que não existe:** “Página não encontrada”, mostrando o endereço e com o botão “Ir para o início” (logado ou não).
- **Tela da fase errada:** quem abre uma tela que não combina com o momento (ex.: `/desafio/novo` já tendo um desafio ativo) é levado à tela certa com um aviso explicando o motivo:
  - sem vaga para mais um desafio → Home, com o aviso de que já existe um desafio de cada tipo;
  - aguardando parceiro → Sala de espera: “Seu desafio ainda aguarda o parceiro…”;
  - sem desafio → Lobby: “Você não está em nenhum desafio agora…”.
- Não há aviso quando a mudança acontece com a pessoa na tela (criou, cancelou, o parceiro entrou) nem ao abrir o app pelo início (`/`).
- Os avisos de uma vez só (como “Check-in publicado!”) não voltam ao recarregar a página.

## Acessibilidade

- Cada tela tem um único `<h1>`. No Login, é a própria marca “DuoFit” (mesmo visual); no Lobby, “Bora começar o desafio?”.
- **Foco do teclado:** quem navega com Tab vê um anel turquesa de 2 px em volta de botões e links (`:focus-visible`, em `index.css`). No toque do celular o anel não aparece.

## Conta e senha

- **Cadastro:** senha com **pelo menos 8 caracteres**, com aviso em português antes de enviar. O mínimo é uma constante só (`MIN_PASSWORD_LENGTH` em `src/lib/formValidation.ts`), usada no cadastro, na redefinição, na troca de senha e na mensagem de senha fraca do servidor. Configure o mesmo mínimo no Supabase Auth para o servidor também garantir (README).
- **Validação dos formulários de conta** (login, cadastro, esqueci a senha, redefinir e alterar senha): mensagens em português embaixo de cada campo, no lugar do balão nativo do navegador (que muda de aparelho para aparelho e às vezes nem aparece no app instalado): “Informe seu e-mail.”, “Digite um e-mail válido.”, “Informe sua senha.”, “Informe seu nome.”, “Crie uma senha.”, “As duas senhas não são iguais.”. Aparecem ao tentar enviar, somem ao corrigir, e o foco vai para o primeiro campo com erro.
- **Depois de entrar** (e-mail, Google ou cadastro), o app sempre abre na **Home**, mesmo que a pessoa tenha saído da conta em outra aba (ex.: Perfil). A única exceção é o link de convite (`/convite/CÓDIGO`): quem o abriu sem estar logado volta para ele depois de entrar. (Sem desafio ativo, a Home leva ao Lobby ou à Sala de espera, como sempre.)
- **Continuar com o Google:** botão oficial do Google (popup com o endereço do DuoFit, sem passar pelo endereço do Supabase). O ID Token vai direto para o Supabase (`signInWithIdToken`) com um nonce de uso único. Quem veio de um convite volta para ele depois de entrar. Sem `VITE_GOOGLE_CLIENT_ID`, ou se o script do Google não carregar, o botão usa o login antigo por redirecionamento.
- **Esqueci minha senha** (Login → Entrar): a pessoa informa o e-mail e recebe um link (`resetPasswordForEmail`). Por segurança, a mensagem é a mesma exista ou não uma conta com o e-mail.
- O link abre `/redefinir-senha`, onde a pessoa digita a senha nova duas vezes (mínimo 8). Link vencido ou já usado mostra “Este link expirou ou já foi usado”, com o caminho para pedir outro. Com a conta aberta e sem ter vindo do link, a tela não mostra o formulário: manda trocar em Perfil → Editar perfil, que pede a senha atual.
- **Alterar senha** (Perfil → Editar perfil → Segurança; abre uma sub-tela no mesmo modal, com seta de voltar): pede a **senha atual**, a nova (mínimo 8, diferente da atual) e a confirmação, cada uma com botão de mostrar/ocultar. O Supabase aceita trocar sem a senha atual, então o app confere antes, numa conexão separada e temporária que não mexe na sessão aberta; senha errada mostra “A senha atual está incorreta.” embaixo do campo. Ao concluir, aparece o aviso “Senha alterada” e o modal volta para o Editar Perfil. Voltar ou fechar limpa o que foi digitado. Isso protege de quem pegar o celular desbloqueado.
- **Conta só do Google** (sem senha): a sub-tela vira **Criar uma senha** (só nova + confirmação), para entrar também com e-mail e senha. Ao criar, o app marca `has_password` nos metadados da conta, e da próxima vez pede a senha atual.
- Se o Supabase exigir login recente para trocar a senha (“Secure password change”), o app renova a sessão com a senha atual já conferida e tenta de novo. Só na conta do Google, que ainda não tem senha, ele pede para sair e entrar de novo.

## Perfil & Ajustes

- **Editar perfil:** modal centralizado com título e “X” fixos no topo e “Salvar alterações” fixo no rodapé, desabilitado até o nome ou a foto mudar. Tem a foto, o nome de exibição (2 a 40 letras), o e-mail (só leitura, com o tipo de login) e a linha que abre a senha (veja Conta e senha). Salvou: o nome e a foto mudam na hora, aparece “Perfil atualizado” e o modal fecha. Ir à senha e voltar não perde o nome nem a foto escolhidos. Abre também pelo link `/perfil?editar=1`. A foto é comprimida no navegador (512 px, JPEG) e vai para o bucket **privado** `avatars` como `{user_id}/avatar-{data}.jpg` (o perfil guarda esse caminho); a anterior é apagada depois que a nova é salva. Só a própria pessoa e quem divide um desafio com ela conseguem abrir a foto, por link temporário de 1 h (migration `20261229000000_private_avatars_and_invite_preview.sql`). A foto da conta Google continua vindo do Google.
- **Notificações:** os interruptores valem para a conta (todos os aparelhos). “Permitir cutucadas” também bloqueia a cutucada no banco. O lembrete de pesagem só aparece se o desafio tiver pesagem semanal. Veja a seção Notificações push.
- **Instalar App:** o card se adapta ao aparelho (`src/lib/pwaInstall.ts` guarda o evento de instalação do navegador desde a abertura do app, antes de a pessoa chegar ao Perfil):
  - **Chrome (Android/computador):** botão “Instalar DuoFit agora”, que abre o diálogo do navegador. Se a pessoa recusar, o navegador não deixa abrir de novo na hora: o card passa a mostrar a instrução pelo menu.
  - **iPhone/iPad:** passo a passo em 3 etapas (Compartilhar → “Adicionar à Tela de Início” → “Adicionar”). No Chrome/Firefox do iPhone o ícone fica “na barra do navegador”; no navegador de dentro do Instagram/Facebook, o card pede para abrir no Safari.
  - **Outros navegadores** (Firefox, Samsung Internet, Safari do Mac…): instrução pelo menu, conforme o aparelho. No Android: “Abra o menu do navegador (⋮ ou ☰) e toque em ‘Instalar app’ ou ‘Adicionar à tela inicial’”. No computador: “procure ‘Instalar DuoFit’ ou ‘Instalar app’ (no Mac, ‘Adicionar ao Dock’)”. O Safari só é citado no iPhone/iPad (`isIos`); Chrome/Edge/Firefox de computador que se apresentam como Mac com toque não contam como iPad.
  - **Já instalado:** aberto pelo ícone, o card não aparece; logo depois de instalar pela aba do navegador, ele confirma “DuoFit instalado!”.
- **Ver tutorial** (em Conta e Desafio): reabre o tutorial desde o 1º slide, em modo revisão (veja Tutorial).
- **Versões e novidades** (em Conta e Desafio, entre “Ver tutorial” e “Sair da conta”): mostra a versão do app (ex.: “v1.0.0”, vinda do `package.json`) e abre um modal com as versões da mais nova para a mais antiga; a atual leva um “• Atual” discreto. Dentro de cada versão as mudanças aparecem agrupadas em Novidades, Melhorias e Correções (só os grupos com itens), sem etiqueta por linha. A data aparece no formato DD/MM/AAAA, no horário local (`src/constants/changelog.ts`).
- O topo é um card branco com foto, nome e e-mail; a cor da pessoa aparece só no anel da foto e no botão de editar. O código do convite só aparece enquanto falta o parceiro. A tela tem um único título principal (“Perfil & Ajustes”); o nome da pessoa é um subtítulo.
- **Histórico de desafios** (`/historico`, também no Lobby; vindo do Perfil, a navegação inferior continua na tela): desafios que já passaram da data final, com o placar final, quem venceu o X1 (ou empate) e se a meta do casal foi batida. Desafios cancelados (na sala de espera ou em andamento) não aparecem.

## Tutorial (primeiro acesso)

- **Quando abre:** uma única vez por conta, logo depois do primeiro login, em tela cheia por cima da tela em que a pessoa caiu (Lobby, convite ou Home). Nunca por cima da tela de carregamento nem do login. Dá para rever a qualquer momento em **Perfil → Ver tutorial**.
- **Slides** (ilustração 3D das capivaras + 3 linhas curtas com ícone e palavra-chave em negrito; o botão principal e o ponto ativo ganham a cor do slide):
  1. “Dois jeitos de competir” (coral, com o cabo de guerra dos casais): Duelo no Casal, Duelo entre Casais e os dois ao mesmo tempo, trocando pelo botão no topo da tela.
  2. “Dispute ponto a ponto. Vença em dupla.” (coral): modo competitivo (cada categoria pontua 1x por dia no placar individual), Meta Cooperativa do Duelo no Casal (treinos extras no mesmo dia somam para o prêmio) e sequência diária.
  3. “Check-in rápido para qualquer treino” (coral): botão + com as mais frequentes ou por categoria, foto real tirada na câmera e o mesmo check-in valendo nos dois desafios.
  4. “Água e Dieta no ritmo do dia” (turquesa): garrafinhas de 500 ml sem foto (pontua com 100%), meta pelo peso privado (editável no Perfil) e Dieta 100% com foto ou print.
  5. “Evoluam juntos e ganhem medalhas” (roxo): selo “Treino em Casal” no Feed e pontos de bônus, reações e cutucadas no Diário, até 28 medalhas no Livro de Conquistas e gráficos semanais.
  6. Instalação do app (coral), **só quando o DuoFit não está aberto pelo ícone**. Aberto pelo ícone (já instalado), o tutorial tem um slide a menos e o último botão é “Começar” (ou “Fechar” no Perfil).
- **Enquanto o Duelo entre Casais não é lançado em produção**, lá o tutorial não fala dele: sai o slide 1, a linha “Vale nos dois” dá lugar a “Do jeito de vocês” (categorias e pontos são escolhidos ao criar o desafio) e a Meta Cooperativa volta ao texto sem o nome da modalidade.
- **Aviso para quem já usa o app:** quem já tinha visto o tutorial recebe uma única vez, na Home ou no Lobby, uma folha com o slide “Dois jeitos de competir” e os botões “Entendi” e “Ver tutorial completo”. Não abre por cima de convite, resultado ou check-in. O registro é do aparelho: em outro celular, aparece uma vez de novo. Quem faz o tutorial completo no primeiro acesso não recebe o aviso.
- **Textos:** o tutorial chama o placar individual de “modo competitivo” / “Placar Competitivo”, nunca pelo nome interno.
- **Slide de instalação**, conforme o aparelho:
  - navegador de dentro de outro app (WhatsApp, Instagram, Facebook…): explica que por ali não dá para instalar, pede para abrir no Safari (iPhone) ou no Chrome (Android) pelo menu (•••) e oferece **Copiar link** (“Link copiado!”; sem permissão de área de transferência, mostra o link para copiar à mão);
  - Chrome/Android: **Instalar DuoFit**, que abre o diálogo do navegador. Ao aceitar, aparece “DuoFit instalado!” e o botão “Começar”. Se recusar, o slide passa para a instrução pelo menu;
  - iPhone/iPad: passo a passo (Compartilhar → “Adicionar à Tela de Início” → “Adicionar”) e o lembrete de abrir pelo ícone;
  - outros navegadores: a mesma instrução pelo menu do card do Perfil (Android ou computador, sem citar o Safari).
- **Nunca prende:** “Pular” no topo (menos no último slide), Esc e, no slide de instalação, “Continuar no navegador por enquanto” (no iPhone, “Já adicionei, continuar”) sempre fecham o tutorial.
- **Navegação:** botões Voltar/Próximo, pontos clicáveis, arrastar para os lados e as setas do teclado. Com “reduzir movimento” ativado no aparelho, a troca é instantânea.
- **Registro de “visto”:** concluir, pular ou continuar no navegador marca o tutorial como visto no banco (`user_settings.onboarding_completed`, que só a própria pessoa lê; o parceiro não vê) e no aparelho, para não reabrir. Rever pelo Perfil não altera esse registro. Sair da conta apaga o registro do aparelho, mas o do banco continua: ao entrar de novo, o tutorial não volta. Sem internet na hora de gravar, o aparelho guarda e o app grava no banco na próxima abertura. Se o banco não responder, o tutorial simplesmente não abre naquela vez: a entrada no app nunca trava.

## Notificações push

- **Ativar é por aparelho:** Perfil → “Ativar notificações neste aparelho” pede a permissão do navegador e salva a inscrição (`push_subscriptions`). Uma pessoa pode ter vários aparelhos. “Desativar” remove a inscrição.
- **iPhone:** só funciona com o app instalado na Tela de Início (iOS 16.4+). Pelo Safari normal, o app explica isso em vez de mostrar o botão.
- **Sair da conta** remove a inscrição do aparelho antes do logout. Sai só daquele aparelho (os outros continuam logados) e funciona sem internet. Se outra conta entrar no mesmo navegador e ativar, o aparelho passa a ser dela.
- **Quando dispara:**
  - **Novo check-in do parceiro** (só atividades, não Day Off), se o parceiro deixou “Novo check-in do parceiro” ligado. Abre o Diário filtrado no parceiro. Treino junto avisa “🤝 {nome} registrou o treino de vocês! … já contou para você também 💪” e abre os Treinos Juntos; a cópia do parceiro não gera aviso.
  - **Reação** (só até o fim do desafio; depois dá para reagir, mas sem aviso): quando o parceiro reage a um check-in seu (“🔥 Ana reagiu ao seu treino!”, com a atividade e o dia), se você deixou “Reações nos meus treinos” ligado. Várias reações seguidas no mesmo check-in substituem a notificação anterior em vez de empilhar. Abre o Diário em “Meus”.
  - **Cutucada**, para quem foi cutucado. Abre a Home.
  - **Desafio cancelado**: para o parceiro de quem cancelou, sempre (sem interruptor). Abre o Lobby.
  - **Lembrete de pesagem**: todo dia às 9h (Brasília) o banco verifica quem está no 1º dia de uma semana do desafio (S1 é o dia do início), com pesagem semanal ativa, lembrete ligado e sem peso registrado naquela semana. Abre Diário → Evolução.
  - **Fim do desafio**: às 9h (Brasília) do dia seguinte ao último dia, “🏁 O desafio acabou!” para os dois, sem interruptor para desligar (é um aviso único). Abre a tela de resultado.
  - **Teste**: botão “Enviar teste” no Perfil, só para os próprios aparelhos.
- **Quem decide o texto e o destinatário é o banco** (triggers, `private.send_weight_reminders` e `private.send_challenge_ended_notices`); a Edge Function `send-push` só cifra e entrega, e apaga inscrições que o navegador invalidou (404/410).
- Se o push não estiver configurado (sem os segredos no Vault), nada muda no app: check-ins e cutucadas funcionam normalmente. Um erro no envio nunca impede um check-in.

## Fim do desafio

- **Último dia:** a Home mostra o aviso “🔥 Último dia!” com quem está na frente no X1 (e por quanto, ou se está empatado).
- **Tela de resultado** (`/resultado/:id`): aparece **uma vez por pessoa**, antes do Lobby, na primeira abertura depois do último dia. Também abre pela notificação “O desafio acabou!” e pelo Histórico (“Ver resultado completo”), quantas vezes a pessoa quiser.
- **“Já vi”** fica no servidor (`challenge_members.result_seen_at`, via `mark_challenge_result_seen`): quem viu no celular não vê de novo no computador. Só é marcado ao tocar em “Começar novo desafio”, “Ir para o início” ou “Ir para o desafio atual”; fechar o app no meio mostra a tela de novo na próxima abertura. Só o desafio encerrado **mais recente** pode abrir sozinho.
- **Conteúdo:** vencedor do X1 (com o critério: pontos ou desempate pelo streak), placar final, prêmio do X1 com o texto do ponto de vista de quem vê (“Você ganhou! Quem paga é…” / “Você paga para…” / revanche no empate), meta do casal (batida ou quanto faltou) e retrospectiva: dias treinados, melhor streak e Days Off usados de cada um; treinos juntos, total de check-ins e atividade favorita do casal. O peso fica de fora.
- **Compartilhar** abre o compartilhamento do celular com um resumo em texto; onde não existe, copia o resumo.
- Quem já está num desafio novo (ex.: abriu pelo Histórico) não vê “Começar novo desafio”.

## Atualização ao vivo

- Enquanto o app está aberto nas abas principais, novos check-ins, check-ins removidos, estornos de Day Off e cutucadas
  chegam pelo Supabase Realtime e recarregam placar, meta e Status de Hoje automaticamente.
  Reações do parceiro recarregam só o Feed. Ao voltar ao app depois de 30 s em segundo plano, os dados
  do desafio recarregam (a conexão ao vivo pode ter caído).
- **Último dado salvo no aparelho:** o app guarda no navegador os últimos dados carregados (por até 24 h)
  e os mostra na hora ao reabrir, já recarregando do banco em segundo plano. O que mudou aparece em
  seguida. Ao sair da conta esses dados são apagados (junto com o rascunho de água, as semanas de pesagem ignoradas e a opção de esconder o peso), então outra pessoa no mesmo aparelho nunca vê
  dados da conta anterior. Uma versão nova do app descarta o que estava salvo.

## Card para compartilhar (Stories)

- **Onde:** “Compartilhar conquista” (com ícone de compartilhar) na comemoração de conquista nova e no detalhe de uma medalha **desbloqueada** (do casal ou minha; bloqueada não tem o botão); “Compartilhar marco” no card da Meta Cooperativa da Home quando ela chega a 100%.
- **A imagem:** PNG 1080×1920 (9:16) desenhado num canvas, com fundo coral → roxo → turquesa, a faixa (“Conquista do casal”, “Conquista de {nome}” ou “Meta cooperativa batida”), o nome do desafio, a medalha (versão em 480 px) ou a dupla com o troféu, o título, a frase da conquista (ou o prêmio do casal), o placar dos dois (eu primeiro) e a marca DuoFit no pé. Texto e marca ficam fora das bordas que o Instagram cobre.
- **Compartilhar:** no celular abre a folha do sistema com o arquivo (Web Share com arquivos) e um texto curto (“Desbloqueamos “Cutucada Eficaz” no DuoFit! 🏆”). Onde não há compartilhar com arquivo (computador), baixa o PNG e o botão mostra “Imagem salva!”. Fechar a folha sem escolher nada não é erro.
- Nos modais a imagem é gerada assim que eles abrem (o compartilhar do celular só abre logo depois do toque); na Home ela começa no toque. O código do desenho e as medalhas em alta só baixam nessa hora: não entram no carregamento do app nem no cache offline.

## Modais

- **Com campo de texto** (Peso da semana, Editar perfil, Cancelar desafio, Modalidades do check-in): modal centralizado, preso à área visível da tela (`visualViewport`). Com o teclado do celular aberto, ele encolhe e fica acima do teclado; o mascote do topo some para sobrar espaço. Fecha pelo “X” ou Esc (sem botão “Cancelar” solto).
- **Sem campo de texto** (conquistas, descartar check-in, cancelar na sala de espera): folha que sobe de baixo.
- Todos usam o mesmo fundo escuro com leve desfoque e travam a rolagem da página de trás.
