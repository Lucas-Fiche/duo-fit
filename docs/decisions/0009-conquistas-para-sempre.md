# 0009 — Conquistas para sempre

- **Status:** Aceita
- **Data:** 2026-12-29

## Contexto
O Livro era calculado na hora, por desafio: quando um acabava, as medalhas sumiam. As de duelo e o Clube dos 50 já somavam
tudo, então a regra também estava misturada.

## Decisão
- **A medalha é da pessoa** e fica em `user_achievements` (uma linha por pessoa, conquista e desafio). As do casal geram uma linha
  para cada um dos dois.
- **Repetir em outro desafio soma no contador** (×2, ×3). As de "primeira vez" e as somas de vida inteira saem uma vez só.
- **O cálculo não mudou:** `get_achievements` continua sendo a regra e o progresso do desafio. `get_achievement_book` grava o que
  ela mostra pronto e devolve progresso + medalhas numa chamada.
- **Quem grava é a leitura do Livro**, não um trigger: o check-in continua rápido, e o app já relê as conquistas a cada mudança.
- **Comemoração no banco** (`seen_at`), no lugar da lista no aparelho: não repete em outro celular.

## Alternativas descartadas
- Calcular somando todos os desafios, sem gravar: remover um check-in ou apagar um desafio tiraria medalhas antigas.
- Trigger em check-ins, pesagens e cutucadas: pesaria em cada publicação e não cobriria o fim dos duelos.
- Zerar por desafio: mais novidade, mas tira o valor de recordação.

## Consequências
Um check-in publicado por engano e removido depois deixa a medalha, se o Livro já a tiver gravado. Mudar a regra de uma conquista
vale daqui para a frente: não tira de quem já ganhou.
