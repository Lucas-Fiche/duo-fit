// Medalhas 3D: WebP de 160px (2x os 80px do maior uso, ~8 a 14 KB cada).
// Importadas pelo Vite: o nome final ganha um hash (cache longo e seguro) e o
// service worker do PWA já baixa todas na instalação.
import casalMetaBatida from '@/assets/achievements/casal-4-meta-batida.webp'
import casalCutucadaEficaz from '@/assets/achievements/casal-3-cutucada-eficaz.webp'
import casalSintoniaFina from '@/assets/achievements/casal-2-sintonia-fina.webp'
import casalTreinoJuntos from '@/assets/achievements/casal-1-treino-juntos.webp'
import indivPrimeiroPasso from '@/assets/achievements/indiv-1-primeiro-passo.webp'
import indivFogoNoParquinho from '@/assets/achievements/indiv-2-fogo-no-parquinho.webp'
import indivImparavel from '@/assets/achievements/indiv-3-imparavel.webp'
import indivDescansoMerecido from '@/assets/achievements/indiv-4-descanso-merecido.webp'
import indivModoFera from '@/assets/achievements/indiv-5-modo-fera.webp'
import indivPolivalente from '@/assets/achievements/indiv-6-polivalente.webp'
import indivMadrugador from '@/assets/achievements/indiv-7-madrugador.webp'
import indivFocoTotal from '@/assets/achievements/indiv-8-foco-total.webp'

/**
 * Catálogo do Livro de Conquistas. As regras de cada uma são calculadas no
 * banco (função get_achievements); aqui ficam só os textos, a imagem da
 * medalha e a cor de apoio (fundo do detalhe, barra de progresso). A chave (key) é a mesma que o banco devolve.
 */
export type AchievementKey =
  | 'first_together'
  | 'in_sync'
  | 'effective_nudge'
  | 'goal_reached'
  | 'first_step'
  | 'streak_7'
  | 'streak_30'
  | 'day_off'
  | 'beast_mode'
  | 'versatile'
  | 'early_bird'
  | 'focus'

/** couple = uma conquista só para o casal; individual = cada um tem a sua. */
export type AchievementScope = 'couple' | 'individual'

export type AchievementTone = 'coral' | 'teal' | 'purple' | 'gold'

export type AchievementDefinition = {
  key: AchievementKey
  scope: AchievementScope
  name: string
  /** O que precisa fazer (aparece no detalhe e na comemoração). */
  requirement: string
  /** Frase motivacional do card de detalhe. */
  phrase: string
  /** URL da medalha 3D (WebP). Bloqueada = a mesma imagem com filtro cinza. */
  image: string
  tone: AchievementTone
  /** Unidade da mini barra de progresso (ex.: "3/7 dias"). */
  unit?: string
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // Conquistas do casal
  {
    key: 'first_together',
    scope: 'couple',
    name: 'Primeiro Treino Juntos',
    requirement: 'Façam o primeiro check-in marcado como "Treinamos juntos".',
    phrase: 'Suar junto aproxima. Esse foi só o primeiro de muitos!',
    image: casalTreinoJuntos,
    tone: 'purple',
  },
  {
    key: 'in_sync',
    scope: 'couple',
    name: 'Sintonia Fina',
    requirement: 'Os dois treinam no mesmo dia, 7 vezes no desafio.',
    phrase: 'Quando um vai, o outro vai junto. Isso é parceria de verdade.',
    image: casalSintoniaFina,
    tone: 'teal',
    unit: 'dias',
  },
  {
    key: 'effective_nudge',
    scope: 'couple',
    name: 'Cutucada Eficaz',
    requirement: 'Mande uma cutucada e o parceiro treina no mesmo dia, depois dela.',
    phrase: 'Às vezes, tudo o que a gente precisa é de um empurrãozinho.',
    image: casalCutucadaEficaz,
    tone: 'coral',
  },
  {
    key: 'goal_reached',
    scope: 'couple',
    name: 'Meta Batida',
    requirement: 'Atinjam 100% da Meta Cooperativa do desafio.',
    phrase: 'Objetivo cumprido lado a lado. Hora de aproveitar o prêmio!',
    image: casalMetaBatida,
    tone: 'gold',
    unit: 'pts',
  },

  // Individuais
  {
    key: 'first_step',
    scope: 'individual',
    name: 'Primeiro Passo',
    requirement: 'Publique o seu primeiro check-in de atividade.',
    phrase: 'Toda jornada começa com um passo. O seu já foi dado!',
    image: indivPrimeiroPasso,
    tone: 'teal',
  },
  {
    key: 'streak_7',
    scope: 'individual',
    name: 'Fogo no Parquinho',
    requirement: 'Chegue a uma sequência de 7 dias seguidos (treino ou Day Off).',
    phrase: 'Uma semana inteira sem falhar. O foguinho está aceso!',
    image: indivFogoNoParquinho,
    tone: 'coral',
    unit: 'dias',
  },
  {
    key: 'streak_30',
    scope: 'individual',
    name: 'Imparável',
    requirement: 'Chegue a uma sequência de 30 dias seguidos (treino ou Day Off).',
    phrase: 'Um mês sem parar. Isso já virou estilo de vida!',
    image: indivImparavel,
    tone: 'gold',
    unit: 'dias',
  },
  {
    key: 'day_off',
    scope: 'individual',
    name: 'Descanso Merecido',
    requirement: 'Use uma carta de imunidade (Day Off).',
    phrase: 'Descansar também faz parte do treino. Recarregue e volte com tudo!',
    image: indivDescansoMerecido,
    tone: 'teal',
  },
  {
    key: 'beast_mode',
    scope: 'individual',
    name: 'Modo Fera',
    requirement: 'Registre 5 treinos com esforço máximo (5 de 5).',
    phrase: 'Você deixou tudo no treino. Respeita a fera!',
    image: indivModoFera,
    tone: 'coral',
    unit: 'treinos',
  },
  {
    key: 'versatile',
    scope: 'individual',
    name: 'Polivalente',
    requirement: 'Treine 3 modalidades diferentes no desafio.',
    phrase: 'Variar o treino deixa o corpo esperto. Mandou bem!',
    image: indivPolivalente,
    tone: 'purple',
    unit: 'modalidades',
  },
  {
    key: 'early_bird',
    scope: 'individual',
    name: 'Madrugador',
    requirement: 'Registre um treino entre 4h e 7h da manhã.',
    phrase: 'Enquanto o mundo dormia, você já estava treinando!',
    image: indivMadrugador,
    tone: 'gold',
  },
  {
    key: 'focus',
    scope: 'individual',
    name: 'Foco Total',
    requirement: 'Faça 10 check-ins de hábitos (atividades que não contam como treino).',
    phrase: 'Os pequenos hábitos de todo dia são os que mudam tudo.',
    image: indivFocoTotal,
    tone: 'purple',
    unit: 'hábitos',
  },
]
