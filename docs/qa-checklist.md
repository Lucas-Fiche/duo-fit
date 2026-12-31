# Checklist de QA (antes de cada release)

Teste em **375 px** de largura (e em 390×844 nas telas cheias). Use duas contas de teste
(quatro no Duelo entre Casais; seeds em `supabase/seed/`) e nunca dados de produção.

## Build

- [ ] `npm run lint` sem erros.
- [ ] `npm run build` OK (`tsc -b` + Vite + service worker). Sem aviso novo de chunk gigante.
- [ ] Mudou o schema? Migration nova aplicada no **DuoFit Dev** (`npm run db:push`), `database.types.ts` e README atualizados.
- [ ] Testado no domínio de dev (etiqueta "DEV" visível), nunca apontando para o banco de produção.
- [ ] `docs/` atualizado no mesmo commit.

## Formulários

- [ ] Login/cadastro/esqueci/redefinir/alterar senha: erros em PT-BR embaixo do campo, sem balão nativo, e o foco vai ao primeiro erro.
- [ ] A senha curta mostra a mensagem com o mínimo de `MIN_PASSWORD_LENGTH`.
- [ ] Setup: `/desafio/novo` abre em branco. A meta manual recusa 0, vazio e valores acima de 99.999, com erro embaixo do campo.
- [ ] Botões de envio não disparam duas vezes (duplo toque).

## Convites

- [ ] Convite aberto sem login → Login na aba **Entrar** → depois do login volta ao convite com a prévia completa (nome, criador, datas, meta, prêmios).
- [ ] Convite inválido, cancelado, encerrado ou completo → mensagem certa, sem alerta preso depois do login.
- [ ] Sala de espera mostra o código. Depois que o parceiro entra, o Perfil mostra a foto e o nome de "Sua dupla".

## Duelo entre Casais (4 contas)

- [ ] Etapa 1 mostra as duas modalidades; "Voltar" mantém o que foi preenchido; nenhum convite existe antes de "Criar Desafio e Gerar Convite".
- [ ] Os 4 mascotes aparecem em grade 2 × 2; em qualquer par, a corda fica contínua e com a mesma espessura dos dois lados, no Placar do Duelo e na Sala de espera.
- [ ] Tocar em "Duelo entre Casais" rola a tela até "Seu casal"; no iPhone, o último card não encosta na barra do botão "Continuar".
- [ ] Os convites são diferentes; o do adversário vai direto aos dados do desafio e a "Monte o seu casal", com cor e mascotes "Em uso" bloqueados; o de parceiro(a) diz "Fazer dupla com {nome}" na cor do casal.
- [ ] Sala de espera: código e "Convidar parceiro/a" na cor do casal (coral, turquesa e azul); o convite do adversário fica neutro.
- [ ] Peças de pontos no Placar do Duelo: mesma altura dos dois lados, a soma fecha com o total, nome longo com reticências, "Você" na cor do casal e a barra do bônus sem cortar o texto em 320px.
- [ ] Placar do Duelo: fotos grandes e inteiras dos dois casais de 320 a 430px, sem encostar no outro lado.
- [ ] Sala de espera: 4 lugares, cada casal vê só o próprio código, quem entrou tem "Sair do desafio" e só quem criou cancela. Com a 4ª pessoa, abre a Home.
- [ ] Home com capivaras à esquerda × araras, tucanos ou veados à direita e o inverso (cada conta vê o próprio casal à esquerda), sem cortar chifres, bicos nem tênis.
- [ ] Duelo antigo com onças, ariranhas ou lobos abre normalmente, com araras, tucanos e veados no lugar.
- [ ] Sem Meta Cooperativa. "Cutucar" só no parceiro. Adversário: "Ver treino" ou relógio.
- [ ] Diário: "Todos", "Treinos" (sem água, dieta, Day Off nem conquistas) e "Meu Casal", selo do casal em cada post; adversário não vê litros nem motivo do Day Off.
- [ ] Evolução: "Por casal" e "Por pessoa", meu casal primeiro, eixo Y inteiro. Hidratação só do meu casal.
- [ ] Extra na mesma categoria: selo "Categoria já pontuada" e nenhum ponto a mais. Treino em Casal soma o bônus 1x por dia.
- [ ] Home: o Prêmio do Duelo é dourado claro, um reflexo só dá 3 voltas lentas na borda e some, e o halo continua de leve; com "reduzir movimento" ligado, fica parado.
- [ ] Diário: Treino em Casal em card rosa, com as fotos do casal e a de quem fez o check-in por cima, para os dois e para o casal adversário; os corações sobem uma vez e os dois maiores param cruzados no centro do topo (também no Safari do iPhone).
- [ ] "+ Nova recompensa" (nos dois prêmios) e "Personalizar meta de pontos" mostram o formulário inteiro, sem abrir o teclado; ele só abre ao tocar no campo. Conferir no iPhone.
- [ ] Meta personalizada: "Adicionar" cria o card "Personalizada" marcado; "Cancelar" não muda nada; criar o desafio com a meta digitada e não adicionada avisa no campo.
- [ ] Prêmios com imagem (nenhum emoji) em Criar desafio, Convite, Sala de espera, Home, Regras, Resultado e Histórico; prêmio antigo com emoji livre mostra a imagem mais parecida (Presente, se não houver).
- [ ] Cancelar: um casal pede, o outro vê e concorda; dá para desistir antes. Resultado e Histórico mostram o casal vencedor e o Prêmio do Duelo.
- [ ] Build de produção: "Criar Novo Desafio" começa na Etapa 1, com as duas modalidades.

## Dois desafios ao mesmo tempo

- [ ] Com um desafio, a pílula abre "Seus desafios" e oferece a outra modalidade; com dois, trocar muda Home, Diário e Regras, e a escolha continua ao reabrir o app.
- [ ] Um desafio na sala de espera aparece como "Aguardando" e o outro segue funcionando.
- [ ] "Vale também em…" publica nos dois com os pontos de cada um; desligada, continua desligada no próximo check-in.
- [ ] Chave travada com o motivo: categoria fora do catálogo, já registrado lá, meta de água maior lá, outro desafio sem começar.
- [ ] Do casal para o Duelo entre Casais, aparece o aviso de que o adversário verá a foto e a legenda.
- [ ] Day Off nos dois gasta uma carta em cada. Peso salvo em um aparece no outro, e o botão roxo some nos dois.
- [ ] Remover um check-in que vale nos dois pergunta "Remover dos dois" ou "Só deste desafio".
- [ ] Notificação de um desafio abre esse desafio, mesmo com o outro na tela.
- [ ] Cancelar ou terminar um passa para o outro, sem cair no Lobby.

## Mobile, PWA e gráficos

- [ ] Evolução: rótulos do eixo Y como "100,5" não cortam. Barras com valor 0, 1 e estreitas desenham sem deformar.
- [ ] Status de Hoje nos 4 estados: ninguém treinou, só o parceiro, só você, os dois.
- [ ] Status de Hoje: foto (ou iniciais) com o status no canto e horário inteiro em 320, 360 e 375px.
- [ ] "Ver treino" abre o Diário na postagem certa: parceiro, adversário, Treino em Casal e treino fora da 1ª página do Feed.
  Day Off também.
- [ ] Placar Competitivo nos 3 estados: você lidera, o parceiro lidera, empate (inclusive 0 a 0). O título não quebra linha.
- [ ] Menu inferior: tocar numa aba anima o ícone e o fundo uma vez, sem atrasar a troca; o "+" afunda e volta. Com "reduzir movimento", troca sem animação.
- [ ] Onboarding no navegador (6 slides, com instalação) e em modo standalone (5 slides); com `COUPLES_DUEL_ENABLED` desligada, 5 e 4, sem citar o Duelo entre Casais. Pular, Esc e "Continuar no navegador" fecham.
- [ ] Conta nova: concluir o tutorial, sair e entrar de novo não o reabre (o visto foi gravado no banco).
- [ ] Conta que já viu o tutorial: o aviso “Dois jeitos de competir” abre uma vez na Home ou no Lobby; “Entendi” fecha e “Ver tutorial completo” abre o carrossel.
- [ ] Instalação: o Safari aparece **só** no iPhone/iPad. Android e desktop mostram a instrução pelo menu.
- [ ] Modais com teclado aberto (peso, editar perfil) ficam acima do teclado. Folhas respeitam a safe-area.
- [ ] Editar Perfil (375, 390 e 430px): topo e rodapé fixos, "Salvar alterações" desabilitado até mudar nome ou foto, nada por cima do modal;
  depois de salvar, nome e foto mudam na hora.
- [ ] Alterar senha: voltar e "X" limpam os campos; erros embaixo de cada campo (atual errada, menos de 8, confirmação diferente, igual à atual);
  errar a atual não desloga; ao trocar, o aviso aparece por cima do modal. Conta só do Google vê "Criar uma senha".
- [ ] "Metas pessoais" no Perfil: sem nenhuma pesagem, só os botões "Definir meta de água" e "Registrar peso"; ao salvar o peso, os dois viram um card com a meta de água e o peso ("Editar").
- [ ] Na semana seguinte: o card mostra o último peso, sem "Editar", e o botão "Registrar peso da semana N". Sem pesagem semanal, só a meta de água; sem a Meta de Água, só o peso. Com o peso escondido na Evolução, aparece "••,• kg".
- [ ] Modal do peso igual na Home, no Perfil e na Evolução: a gota enche e esvazia até haver um peso válido, a meta de água muda ao digitar sem o modal mudar de altura, e "Salvar peso" fica à vista com o teclado aberto.
- [ ] Acesso rápido (só dev): os quatro perfis entram, senha errada mostra o erro no bloco e trocar de conta não traz dados da anterior.
  No build de produção, `grep -rE "Acesso rápido|teste@example" dist` não encontra nada.
- [ ] Nenhum texto visível com "X1".
- [ ] Perfil → "Versões e novidades" com o selo da versão de `package.json`; o modal lista as versões
  agrupadas (Novidades/Melhorias/Correções, sem pílula por item), marca a atual com "• Atual" e mostra a data local certa.
- [ ] Meta Cooperativa atrás do ritmo mostra "Ritmo: X pts/dia" (sem til, cabe em 375px); batida mostra "Meta batida".
- [ ] Remover check-in: "⋮" só nos meus cards (nunca no do parceiro, nunca com o desafio encerrado), alinhado aos pontos,
  legível no card de Treino em Casal e sem encostar no selo; o menu fecha ao tocar fora e com Esc; card sem linha extra
  embaixo quando não há reações; confirmação com "Cancelar"/"Sim, remover"; duplo toque manda uma remoção só; placar,
  meta, Status de Hoje e Evolução atualizam.
- [ ] Avisos ("Check-in removido", "Peso salvo") aparecem inteiros no topo, abaixo do notch, sem nada por cima (nem o "+",
  nem os botões flutuantes). Treino em Casal: o treino do parceiro continua e o bônus do dia sai.
- [ ] Botão roxo de peso na Home: aparece só com lembrete ligado e sem peso na semana do desafio; some depois de salvar
  ou de "Ignorar peso desta semana" (inclusive após recarregar) e volta na semana seguinte; não cobre os botões do Status de Hoje.

## Livro de Conquistas

- [ ] 3 seções (Casal, Duelo, Individuais) em grade de 3, com rolagem interna e "Fechar" sempre à vista em 375×667, 390×844 e 430×932.
- [ ] "Disciplina na Balança": o parceiro não a vê no Livro, no detalhe nem no Feed; o meu detalhe diz "Só você vê" e não tem "Compartilhar".
- [ ] Depois de uma atualização com conquistas novas, as que já nascem desbloqueadas não disparam uma fila de comemorações.
- [ ] Conquista comemorada não se repete ao trocar de desafio, recarregar ou abrir em outro aparelho.
- [ ] Desafio novo: as medalhas antigas continuam coloridas e o detalhe mostra "Ganhar de novo neste desafio". Ganhou de novo: selo ×2.
- [ ] Remover o check-in que liberou uma medalha não a tira do Livro.

## Cache, privacidade e acessibilidade

- [ ] `/redefinir-senha` com a conta aberta e sem link do e-mail: não mostra o formulário. Pelo link, a senha é trocada.
- [ ] Sair da conta sem internet: volta ao Login, e os outros aparelhos continuam logados.
- [ ] Sem internet, com o app já usado antes: Home e Diário abrem com o que estava guardado; o que não tem dado mostra "Tentar de novo".
- [ ] Sair da conta e entrar com outra no mesmo navegador: nenhum dado ou foto da conta anterior aparece, e o
  `localStorage` não guarda mais rascunho de água, semanas de peso ignoradas nem "esconder peso".
- [ ] Fotos de perfil abrem por link assinado (`/object/sign/avatars/`) e o console não mostra violação de CSP
  (Home, Check-in, Login com o botão do Google, Perfil).
- [ ] O parceiro não vê peso, e-mail nem configurações do usuário atual (conferir Feed, Evolução, Resultado e prévia de convite).
- [ ] Cada tela tem um único `<h1>`. Na 404, o Tab mostra o anel turquesa de foco.
- [ ] Com "reduzir movimento" ativo: carrossel, cabo de guerra e confete sem animação.

## Assets e service worker

- [ ] Imagens novas são WebP em `src/assets/` com `width`/`height`/`decoding="async"`.
- [ ] Arte pesada (`share-*`, `onboarding-*`) continua fora do precache (conferir a contagem de entradas no build).
- [ ] Depois do deploy, o app atualiza sozinho (`autoUpdate`) e o cache persistido antigo é descartado.

## Release (dev → produção)

Passo a passo completo em `docs/ambientes.md`.

- [ ] Tudo acima conferido no domínio de dev.
- [ ] `version` do `package.json` subida e bloco novo no topo de `src/constants/changelog.ts`.
- [ ] Migration nova? `npx -y supabase@3.8.0 migration list --remote=<ref-de-producao>` mostra só as esperadas; então
  `npx -y supabase@3.8.0 db push --remote=<ref-de-producao>` **antes** do merge.
- [ ] Edge Function mudou? `npx -y supabase@3.8.0 functions deploy send-push --no-verify-jwt --use-api --remote=<ref-de-producao>`.
- [ ] Pull request `develop` → `main` aprovado e mergeado; produção conferida no celular (sem etiqueta "DEV").
