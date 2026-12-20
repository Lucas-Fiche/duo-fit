# 0002 — recharts + GlossyBar

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto
A Evolução precisa de gráficos de barras do casal, de linha (peso) e de tooltip/tabela, com o mesmo acabamento 3D
das barras de progresso da Home. Desenhar SVG à mão para cada gráfico duplicaria eixos, escalas e acessibilidade.

## Decisão
Manter recharts para todos os gráficos e aplicar o visual por um `shape` customizado: `GlossyBar`
(`src/features/diary/evolution/GlossyBar.tsx`). Ele trata barras 0, 1 e estreitas, usa `clipPath` com ID único
(`useId`) e calcula a largura do eixo Y pelo maior rótulo (`axisWidth.ts`). As barras horizontais da Home seguem
em HTML/CSS com `ProgressGloss`.

## Consequências
Visual consistente com pouco código. Trocar de biblioteca de gráficos ou desenhar barras sem `GlossyBar` fica proibido
sem um ADR novo. O recharts pesa no bundle, então a Evolução é carregada sob demanda.
