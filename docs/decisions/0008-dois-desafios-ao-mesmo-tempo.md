# 0008 — Um desafio de cada modalidade ao mesmo tempo

- **Status:** Aceita
- **Data:** 2026-12-26

## Contexto
A mesma pessoa quer disputar com o par (Duelo no Casal) e, com ele, contra outro casal (Duelo entre Casais). O app aceitava um
desafio por vez, e registrar o mesmo treino duas vezes seria trabalho dobrado.

## Decisão
- **Até um desafio de cada modalidade.** O limite é do banco (`private.assert_can_start`), por modalidade.
- **Uma tela por vez:** a pílula da modalidade (Home, Diário, Regras e Sala de espera) abre "Seus desafios", e a escolha vale para
  o app inteiro. Ela mora no aparelho (`selectedChallenge.ts`); `?desafio=<id>` nos links das notificações troca sozinho.
- **O check-in continua sendo de um desafio só.** "Vale também em…" cria um segundo check-in no outro, com as regras e os pontos
  de lá, na mesma transação (`publish_check_in_twice`: entra nos dois ou em nenhum). Assim placar, streak, RLS e reações não mudaram.
- **O vínculo entre os dois** fica em `check_in_details` (`twin_check_in_id`, `twin_challenge_id`), que só o casal lê: o
  adversário não descobre que existe outro desafio. Sem chave estrangeira, porque uma segunda relação entre as mesmas tabelas
  deixaria ambígua a junção do Feed; um trigger limpa o vínculo quando um dos dois é removido.
- **A foto é copiada** para a pasta de cada desafio, porque a leitura no Storage é liberada por desafio.
- **O peso** é da pessoa, então o banco repete a pesagem no outro desafio. Day Off e remoção sempre perguntam.

## Alternativas descartadas
- Um check-in ligado a vários desafios: mexeria em todas as consultas, políticas e regras de pontos.
- Uma Home única com os dois placares: tela longa e confusa no celular.

## Consequências
`useChallenge()` devolve o desafio na tela e `other` (o outro em andamento, ou nulo). Código novo que grava num desafio precisa
decidir se vale nos dois e recarregar o cache dos dois. Os itens devolvidos por `publish_check_in_twice` são achados pelo
`challenge_id`, não pela ordem.
