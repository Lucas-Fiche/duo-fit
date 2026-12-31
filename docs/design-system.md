# Design System (estado real)

Tokens em `src/index.css` (Tailwind v4: cada `--color-*`, `--font-*` e `--text-*` vira utilitário).
A referência visual original está em `docs/stitch/duofit_design_system.md`. Em caso de conflito, valem o código e este arquivo.

## Tipografia

- `font-display` = **Nunito** (títulos, números de destaque, botões) e `font-body` = **DM Sans** (texto corrido).
  `font-mono` = Red Hat Mono (códigos de convite). As fontes fazem parte do app: arquivos em `src/assets/fonts/`,
  declarados em `src/index.css` (sem pedido ao Google; licença OFL na pasta). Não use `preload` nelas: medido, atrasa a 1ª pintura.
- Escala: `page-title` 28 (título das telas), `display-lg` 36, `display-md` 30, `headline-lg` 24, `headline-md` 20, `title-md` 16, `body-md` 14,
  `body-sm` 12, `label-lg` 14, `label-sm` 11, `input` 16 (16 px evita o zoom do iOS ao focar).
- Números que mudam (placar, pontos, litros, contadores) usam `tabular-nums` para não "pular" de largura.

## Cores

| Papel | Tokens principais |
|---|---|
| Criador do desafio (coral) | `coral-accent #f26444`, `coral-shade`, `coral-line`, `primary #c94629`, `primary-soft` |
| Casal do Duelo entre Casais (azul) | `blue-accent #2563eb`, `blue-shade`, `blue-line`, `blue-soft` |
| Quem entrou (turquesa) | `teal-accent #0d9488`, `teal-shade`, `teal-line`, `secondary #006a61`, `secondary-soft` |
| Cooperativo / casal (roxo) | `tertiary #732ee4`, `tertiary-shade`, `tertiary-soft`, `tertiary-line` |
| Liderança / prêmio | `gold #f2a900`, `gold-shade`, `gold-soft`, `gold-tint`, `gold-line` |
| Hábitos | `water*` (azul) para Água e `diet*` (verde) para Dieta |
| Estados | `success`, `warning`, `error` (+ `-container`, `-line`) |
| Superfície e texto | `surface #f7f8fa`, `surface-container-lowest #fff`, `on-surface`, `on-surface-variant`, `stroke` |
| Foco | `--color-focus #0d9488` |

A cor acompanha a **pessoa** (`challenge_members.color`, `src/lib/partnerStyles.ts`), nunca a posição no placar.
No Duelo entre Casais, a cor é a do **casal** e vale para os dois; nos gráficos por pessoa, a segunda usa o tom escuro (`SERIES_SHADES`).
O roxo segue reservado ao cooperativo e não é opção de cor de casal.
Nos gráficos, as cores vêm de `src/constants/chartColors.ts`.

## Componentes-chave

- **Card tátil:** `cardClasses({ tone })` em `src/components/ui/cardStyles.ts`, com `rounded-2xl border-2 border-b-4`.
  Tons: `default`, `coral`, `teal`, `blue`, `cooperative`, `danger`. Botões usam `press-3d` (sombra de base que afunda no toque),
  com variantes em `src/components/ui/buttonStyles.ts`.
- **Card Treino em Casal (Feed):** rosa claro (`pink-soft` → `pink-tint`), borda `pink-accent` e base `pink-shade`
  (`src/features/diary/feed/CheckInCard.tsx`), com os textos nas cores normais e o selo 3D `src/assets/brand/selo-treino-casal.webp`.
  Topo com `AvatarPair firstOnTop`: as fotos do casal, a de quem fez o check-in por cima (igual no “Treinamos juntos hoje?”).
  `CoupleHearts`: corações sobem pelo card uma vez (cerca de 6 s) e os dois maiores param cruzados no centro do topo.
- **Animação de destaque tem fim:** toca uma vez e para; nada gira sem parar (exceção: indicador de espera, como a gota
  `WaterDropGauge` do modal do peso, que repete só até o peso ser digitado). Começa quando o elemento aparece na tela
  (`useSeen` + classe `is-running`) e o estado sem animação é o final, usado também com `prefers-reduced-motion`. O que pode
  sair do card fica num pai com `contain: layout`, senão a página muda de altura e rola sozinha.
- **Regras:** texto curto. O que vale para todas as linhas vai no título ("1x por dia"); cada linha tem no máximo um detalhe, e o rodapé, até três
  frases curtas. Não repita em texto o que o desenho já diz (os escudos são o saldo de Days Off).
- **Pessoa em destaque** (ex.: "Sua dupla" no Perfil): foto + rótulo pequeno + nome, nunca uma pílula colorida.
- **Navegação inferior** (`BottomNav`, classes `nav-*` em `src/index.css`): ao tocar, o ícone e o "+" encolhem e voltam com
  `--ease-spring`; ao trocar de aba, o fundo coral claro cresce do centro e o ícone dá um pulinho, uma vez. Até 0,3 s, só
  transform/opacity, sem animar ao abrir o app e desligado com movimento reduzido.
- **Barras horizontais brilhantes (Home):** trilha + `ProgressGloss` (`src/components/ui/ProgressGloss.tsx`,
  `progressStyles.ts`). É um fio branco a 35% no topo do trecho preenchido, que some em trechos curtos.
  Usado na Meta Cooperativa e no cabo de guerra (`TugOfWarBar.tsx`).
- **GlossyBar vertical (recharts):** `src/features/diary/evolution/GlossyBar.tsx`, aplicado via `shape` em `SeriesBarChart`.
  - Não desenha nada com largura ou altura ≤ 0 (valor 0 = sem barra).
  - Raio do topo = `min(w/2, h/2, 10)`, para barras de valor 1 ou estreitas não deformarem.
  - O brilho só aparece com w ≥ 8 e h ≥ 14.
  - `clipPath` com ID único via `useId()`, para dois gráficos na mesma tela não compartilharem recorte.
- **Eixo Y:** largura calculada pelo maior rótulo (`src/features/diary/evolution/axisWidth.ts`), para "100,5" não cortar.
- **Indicador do Placar Competitivo:** ao lado do título, em texto, com coroa na cor de quem lidera ("Você +2" / "{nome} +2").
  Em cinza quando dá "Empate". Sem pílula e sem "pts" (`src/features/home/ScoreboardCard.tsx`).
- **Status de Hoje:** duas linhas espelhadas (parceiro em cima, você embaixo), com a foto e o status no canto
  (`StatusAvatar`), nome truncado ("(Você)" sempre inteiro), subtítulo e botão compacto (`src/features/home/today/`). No Duelo entre Casais há um grupo por casal, o meu em cima, com título de mascotes + nome na cor do casal
  (`TodayTeamHeader`, sem pílula); adversário só tem "Ver treino" ou relógio.
- **Placar do Duelo** (`src/features/home/duel/`): `TugOfWarTeams`, VS dourado, barra `TugBar`, fotos sobrepostas (`AvatarPair size="duel"`: 80px, 72px abaixo de 390px de tela e 56px abaixo de 360px) e, por
  casal, uma bandeja cinza com uma peça tátil por pessoa, na ordem das fotos (`TeamBreakdown`, também no Resultado, sem a bandeja): pontos grandes na cor do casal e nome
  embaixo; a de "Você" fica na cor suave do casal (`selfBorder`). Embaixo, a barra do bônus com dois corações (`TogetherBonusBar`), no rosa do Treino em Casal do Feed: forte no meu casal,
  claro no adversário, cinza sem bônus (nunca dourada: competiria com o Prêmio do Duelo, logo abaixo). Cantos de 10 a 12px, para não virar pílula. O número é de pontos, não de treinos. O meu casal fica sempre à esquerda; as
  linhas dos dois lados ficam alinhadas (`grid-rows-subgrid`) mesmo com um nome maior.
- **Prêmio do Duelo na Home** (`DuelPrizeCard`): único card dourado (`gold-soft` → `gold-tint`), com um reflexo só, que dá 3 voltas lentas (7 s cada) na borda e some
  (`.prize-shine`); depois fica só o halo, que respira de leve (`.prize-glow`; parado com `prefers-reduced-motion`). É destaque: não repita o brilho em outros cards.
- **Cabo de guerra entre casais** (`TugOfWarTeams`): o único componente para as duas duplas, usado na Home, na Sala de espera (`right={null}`
  mostra o quadro "?") e na Etapa 1 da criação (`longRope`). As duplas não trazem a corda que sai da mão: uma corda só (`TugRope`,
  `tug-rope.webp`) passa por trás das duas, então não há emenda nem diferença de espessura, em qualquer par e com espelhamento.
  `TeamArt` é a dupla sozinha, para escolher os mascotes.
- **Peças do duelo** (`src/components/duel/`): `TeamBadge` (selo com o nome do casal), `TeamFields` (nome, cor e mascotes; o que o outro casal
  usa aparece "Em uso"), `TeamsComparison` (tabela lado a lado, sobre `ComparisonTable`).
- **Mascote de casal novo:** WebP 400×331 com a dupla puxando para a esquerda (à direita, o app espelha), corda centrada em y = 172, pés em
  y ≈ 320 e corda **apagada** da mão da frente até a borda direita (a `TugRope` entra 48px e some atrás dessa mão). Entrada em `TEAM_MASCOTS`
  (`src/constants/teams.ts`), tipo `TeamMascot` e migration ampliando o CHECK de `challenge_teams.mascot`.
- **Convites do duelo:** o de parceiro(a) mostra um card único com quem convidou + "Você" na cor do casal (`PartnerInviteCard`); o do casal
  adversário vai do cabeçalho direto aos dados e a "Monte o seu casal". Na Sala de espera, `InviteCard` usa a cor do casal; sem `color`
  (convite do adversário, que ainda não tem cor) fica neutro.
- **Pílulas do cabeçalho** (`HeaderPill`): a da modalidade (`ChallengeSwitcher`) tem base tátil e seta, porque abre "Seus desafios"
  (`ChallengesSheet`); a de dias restantes é só informação. As duas cabem numa linha a partir de 375px.
- **`ModeIcon`:** coração (turquesa) = Duelo no Casal; pessoas (azul) = Duelo entre Casais. Use sempre que os dois desafios aparecem juntos.
- **Chave "Vale também em…"** (`ShareToggle`): card branco com `ModeIcon`, nome do outro desafio, pontos de lá e `Toggle` turquesa.
  Travada, mostra o motivo com cadeado no rodapé do card; ligada, pode mostrar o aviso de privacidade com o olho.
- **Etiqueta DEV** (`EnvBadge`): chapada, âmbar com texto escuro; some com um modal aberto, porque o fundo do `dialog` a borraria.
- **Barra de ação no rodapé** (`BottomActionBar`): a página usa `pb-action-bar` (`src/index.css`), que soma a área segura do iPhone.
- **Botões flutuantes (FAB):** redondos de 64px (`size-16`), borda tátil `border-2 border-b-4`, no canto inferior
  direito acima da navegação (`bottom-[calc(var(--nav-height)+var(--nav-safe)+1rem)]`, acompanhando a coluna `max-w-md`).
  Diário: Livro de Conquistas (`AchievementsFab`, branco). Home: pesagem semanal (`WeightFab`, roxo `bg-tertiary` +
  base `tertiary-shade`, ícone `Scale`, entra com `medal-pop`, desligado com movimento reduzido). A tela com FAB ganha
  padding inferior (`pb-16`/`pb-20`) para o último botão rolar acima dele.
- **Cancelar ou sair do desafio** (Regras e Sala de espera): botão `danger-outline` na largura toda; a confirmação vem no modal.
- **Ações destrutivas:** escondidas num menu "⋮" (`MoreVertical`, 36px, `CheckInMenu`) no canto do cabeçalho do card,
  ao lado dos pontos: cinza (`text-outline`) em todos os cards. O menu é um card tátil pequeno (`z-30`, `min-w-[180px]`) com o item vermelho "Remover check-in" (`Trash2`);
  fecha ao tocar fora, com Esc, ao rolar ou ao escolher. A ação passa por confirmação em `Sheet` com `danger`
  ("Sim, remover", `isLoading`, trava contra duplo toque) + `tonal` ("Cancelar") (`RemoveCheckInSheet`). Sem botão fixo no rodapé.
- **Aviso curto:** `showToast(texto)` (`src/lib/toast.ts`) + `ToastHost` (montado uma vez no `RootLayout`). Pílula verde no
  **topo**, centralizada, abaixo da área segura (`top-[calc(env(safe-area-inset-top)+12px)]`), `z-[60]` acima da navegação,
  do "+" e dos FABs, `pointer-events-none`, some em 3 s; entra com `toast-in` (só transform/opacity, desligado com
  movimento reduzido). O aviso é um `popover`, na mesma camada dos modais nativos: aparece também por cima de um modal aberto.
- **Metas pessoais** (`src/features/profile/goals/`): o que falta preencher é só um botão na largura toda (`water` para a água, coral para o peso);
  o que já tem valor vai para um card branco único (`GoalMeasuresCard`), uma linha por medida: ilustração 3D (`GoalArt`), rótulo, valor e "Editar".
- **Perfil "Conta e Desafio":** linhas com ícone, rótulo e chevron; "Versões e novidades" (`Sparkles`) leva a versão como
  selo (`text-xs font-bold tabular-nums`) e abre `ChangelogSheet`: um card neutro por versão (mais nova primeiro), sem pílula
  por item. A atual tem só um filete roxo no topo e "• Atual" em texto roxo. Os itens ficam agrupados em Novidades,
  Melhorias e Correções (subtítulo `text-[11px]` em caixa alta, sem fundo) com um marcador de 6px (roxo, turquesa, coral).
  A data é guardada em ISO e formatada à mão (`formatChangelogDate`), sem `new Date()`, para não voltar um dia no fuso do Brasil.
- **Modais:** `src/components/ui/Sheet.tsx`.
  - `variant="sheet"` (sem campo de texto): sobe de baixo, `max-h-[90dvh]`, com `safe-area-inset-bottom`.
  - `variant="center"` (com campo de texto): presa ao `visualViewport` (`useVisualViewport`), fica acima do teclado e fecha por "X" ou Esc.
    Ao focar um campo, ele rola para a área visível.
  - `titleBar` (com `center`): título centralizado em barra fixa, "X" redondo e, com `onBack`, a seta de voltar. Para modais com
    mais de uma tela (Editar Perfil → Alterar senha): o `<Sheet>` é o mesmo, só muda o conteúdo. O botão principal vai em `footer`, ligado ao formulário por `form={id}`.
- **Campos:** `TextField` aceita `trailing` (ícone, botão ou unidade dentro do campo) e `large` (um número só, grande e centralizado: peso); senha com mostrar/ocultar usa `PasswordField`.
  - Os dois travam a rolagem do fundo (`useBodyScrollLock`). As telas cheias usam `min-h-dvh`.

## Imagens (WebP em `src/assets/`)

| Pasta | Conteúdo |
|---|---|
| `mascots/` | cancel, day-off, goal-reached, high-five, history, training, waiting, tug-team-capivara, tug-team-arara-caninde, tug-team-tucano, tug-team-veado-campeiro, tug-rope |
| `brand/` | achievements-book, duofit-capivaras (logo, 240×240 com cantos arredondados; `Logo`/`LogoMark` e card de compartilhar), selo-treino-casal, tug-left, tug-right, vs-gold |
| `achievements/` | 28 medalhas: `casal-1..4` e `indiv-1..8` (160px) e as outras 16 com o nome da chave, ex. `coruja_academia.webp` (256px) + `share/share-<nome>.webp` (480px) para o card 9:16 |
| `rewards/` | cafe, cinema, cozinha, drinks, jantar, massagem, pizza, presente, sorvete, sushi, viagem (224×224, fundo transparente) |
| `goals/` | agua, balanca (336px de altura, fundo transparente; `GoalArt`) |
| `onboarding/` | onboarding-compete, -checkin, -habits, -social, -install |

- Toda `<img>` nova leva `width`, `height` (evita salto de layout), `decoding="async"` e `alt` (vazio + `aria-hidden` se for decorativa).
  Fora da primeira dobra, use também `loading="lazy"`.
- `share-*.webp` e `onboarding-*.webp` ficam **fora do precache** do service worker (`globIgnores` em `vite.config.ts`).
- `public/` tem só favicon e ícones do PWA: as duas capivaras (`public/icons/`) e a mesma arte com a etiqueta DEV (`public/icons/dev/`).
  São cinco arquivos por ambiente: `apple-touch-icon` (180px, quadrado e **sem** transparência, porque o iPhone arredonda sozinho),
  `pwa-192` e `pwa-512` (cantos já arredondados), `maskable-512` (Android: arte 10% menor, com sobra para o corte em círculo) e `favicon` (64px).

## Textos e acessibilidade

| Use | Evite |
|---|---|
| "modo competitivo", "Placar Competitivo", "Prêmio do Vencedor" | "X1" |
| "Duelo no Casal", "Duelo entre Casais", "Prêmio do Duelo", "casal {nome}" | "2v2", "equipe", "time", "O {nome do casal}" |
| "Meta Cooperativa", "Meta do Casal", "Treino em Casal" | — |
| "Day Off" / "Days Off" | "carta de imunidade" |
| "Cutucada enviada" (neutro) | formas com gênero ("Cutucado/Cutucada" conforme a pessoa) |
| "2,5 L bebidos" / "registrados" | "L concluídos" |
| Safari só no iPhone/iPad (`isIos`) | citar Safari em Android ou desktop |

- Card da água no Feed (`WaterCheckInCard`): uma ilustração (`GoalArt`) e uma mensagem só, sem gota repetida nem emoji.
  `WaterFill`: a água enche a caixa uma vez (cerca de 6 s) e as ondas param no topo.
- Sem emojis do sistema em botões e badges: use ícones `lucide-react` (ex.: `Share2` em Compartilhar, `Droplet` no botão da água).
  Emoji é aceitável em texto corrido, títulos de comemoração e reações.
- **Prêmio nunca aparece como emoji:** use `<RewardArt emoji={reward.emoji} className="size-…" />` (`src/components/reward/`) com o título em texto
  ao lado. Tamanhos: 80–96 px nos cards de prêmio, 48–64 px em linhas, 36 px no resumo da criação.
- Um único `<h1>` por tela (no Login é a marca, via `<Logo as="h1" />`).
- Foco: anel turquesa de 2 px via `:where(...):focus-visible` global em `index.css`. Não remova `outline` sem substituto.
- `prefers-reduced-motion`: animações (carrossel, cabo de guerra, confete) têm versão sem movimento.
- Erros de formulário: texto embaixo do campo com `aria-invalid`/`aria-describedby`. O foco vai ao primeiro erro (`useFieldValidation`).
- Consulta que falhou: `<QueryError query={query} />` (mensagem + "Tentar de novo"), **só** quando `query.data` está vazio. Com dados
  guardados, mostre os dados; nunca mostre 0 no lugar de um número que não carregou.
- Gráficos têm alternativa "Ver em tabela".
