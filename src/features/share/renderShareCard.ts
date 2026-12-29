import logoUrl from '@/assets/brand/duofit-capivaras.webp'
import goalReachedUrl from '@/assets/mascots/goal-reached.webp'
import type { AchievementKey } from '@/constants/achievements'
import { formatNumber } from '@/lib/format'
import type { PartnerColor } from '@/types/domain'
import type { ShareCardInput, ShareOutcome } from './shareCardTypes'

/*
 * Card 9:16 (1080×1920, tamanho de Stories) desenhado num <canvas>.
 * Este módulo só é carregado quando alguém toca em "Compartilhar": o
 * desenho, as fontes e as medalhas em alta não pesam no app.
 */

const W = 1080
const H = 1920

const COLORS = {
  coral: '#F26444',
  purple: '#732EE4',
  teal: '#0D9488',
  blue: '#2563EB',
  text: '#191C1D',
  muted: '#5C5F60',
  stroke: '#E2E8F0',
}
const PLAYER_COLOR: Record<PartnerColor, string> = { coral: COLORS.coral, teal: COLORS.teal, blue: COLORS.blue }

/*
 * Área segura dos Stories: o Instagram cobre ~250 px no topo (perfil) e no
 * pé (responder). Faixa, marca e texto ficam fora dessas bordas.
 */
const HEADER_TOP = 240
const FOOTER_HEIGHT = 340

const DISPLAY = 'Nunito, ui-rounded, system-ui, sans-serif'
const BODY = '"DM Sans", system-ui, sans-serif'

/** Medalhas em 480 px (as do app têm 160 px e ficariam borradas no card). */
const SHARE_MEDALS = import.meta.glob<string>('@/assets/achievements/share/*.webp', {
  eager: true,
  import: 'default',
})
const MEDAL_FILES: Record<AchievementKey, string> = {
  first_together: 'casal-1-treino-juntos',
  in_sync: 'casal-2-sintonia-fina',
  effective_nudge: 'casal-3-cutucada-eficaz',
  goal_reached: 'casal-4-meta-batida',
  first_step: 'indiv-1-primeiro-passo',
  streak_7: 'indiv-2-fogo-no-parquinho',
  streak_30: 'indiv-3-imparavel',
  day_off: 'indiv-4-descanso-merecido',
  beast_mode: 'indiv-5-modo-fera',
  versatile: 'indiv-6-polivalente',
  early_bird: 'indiv-7-madrugador',
  focus: 'indiv-8-foco-total',
  grudados_no_ritmo: 'grudados_no_ritmo',
  fim_de_semana_a_dois: 'fim_de_semana_a_dois',
  salva_vidas: 'salva_vidas',
  estreia_na_arena: 'estreia_na_arena',
  vitoria_na_arena: 'vitoria_na_arena',
  virada_epica: 'virada_epica',
  no_limite: 'no_limite',
  invictos: 'invictos',
  rivalidade_saudavel: 'rivalidade_saudavel',
  coruja_academia: 'coruja_academia',
  dobradinha: 'dobradinha',
  tanque_cheio: 'tanque_cheio',
  disciplina_balanca: 'disciplina_balanca',
  fim_de_semana_ativo: 'fim_de_semana_ativo',
  clube_50: 'clube_50',
  de_volta_ao_jogo: 'de_volta_ao_jogo',
}

function medalUrl(key: AchievementKey): string | undefined {
  const file = `/share-${MEDAL_FILES[key]}.webp`
  return Object.entries(SHARE_MEDALS).find(([path]) => path.endsWith(file))?.[1]
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Imagem não carregou: ${src}`))
    img.src = src
  })
}

/** Garante as fontes do app no canvas (sem elas, o texto sairia na fonte do sistema). */
async function loadFonts() {
  if (!document.fonts) return
  await Promise.all(
    ['900 80px Nunito', '800 48px Nunito', '400 40px "DM Sans"', '700 40px "DM Sans"'].map((font) =>
      document.fonts.load(font).catch(() => []),
    ),
  )
}

/** Quebra o texto em linhas que cabem na largura (no máximo maxLines; a última ganha "…"). */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth || !line) {
      line = next
    } else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  let last = kept[maxLines - 1]
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1)
  kept[maxLines - 1] = `${last.trimEnd()}…`
  return kept
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

/** Texto com espaçamento entre letras (a faixa do topo), quando o navegador suporta. */
function setLetterSpacing(ctx: CanvasRenderingContext2D, value: string) {
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = value
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, W, H)
  gradient.addColorStop(0, COLORS.coral)
  gradient.addColorStop(0.5, COLORS.purple)
  gradient.addColorStop(1, COLORS.teal)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, W, H)

  // Bolhas suaves e confete fixo (sempre igual: nada de aleatório no card).
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  for (const [x, y, r] of [
    [960, 180, 260],
    [80, 1100, 220],
    [980, 1750, 200],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // Só nas bordas laterais: nunca por cima de texto.
  const confetti: [number, number, string][] = [
    [60, 130, '#FFD166'],
    [1020, 110, '#FFFFFF'],
    [44, 760, '#FFFFFF'],
    [1036, 640, '#FFD166'],
    [40, 1420, '#FFD166'],
    [1040, 1300, '#FFFFFF'],
    [90, 1860, '#FFFFFF'],
  ]
  for (const [x, y, color] of confetti) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(0.6)
    ctx.fillStyle = color
    ctx.globalAlpha = 0.7
    roundRect(ctx, -9, -18, 18, 36, 6)
    ctx.fill()
    ctx.restore()
  }
}

/** Faixa do topo ("CONQUISTA DESBLOQUEADA") + nome do desafio. Devolve onde termina. */
function drawHeader(ctx: CanvasRenderingContext2D, input: ShareCardInput): number {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 34px ${DISPLAY}`
  setLetterSpacing(ctx, '4px')
  const kicker = input.kicker.toUpperCase()
  const pillW = ctx.measureText(kicker).width + 96
  ctx.fillStyle = 'rgba(255,255,255,0.2)'
  roundRect(ctx, (W - pillW) / 2, HEADER_TOP, pillW, 72, 36)
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(kicker, W / 2, HEADER_TOP + 38)
  setLetterSpacing(ctx, '0px')

  ctx.font = `800 52px ${DISPLAY}`
  const lines = wrapLines(ctx, input.challengeName, W - 200, 2)
  lines.forEach((line, i) => ctx.fillText(line, W / 2, HEADER_TOP + 150 + i * 64))
  return HEADER_TOP + 150 + lines.length * 64
}

/** Rodapé: a marca DuoFit. Devolve onde começa. */
function drawFooter(ctx: CanvasRenderingContext2D, logo: HTMLImageElement | null): number {
  const top = H - FOOTER_HEIGHT
  ctx.textBaseline = 'middle'
  ctx.font = `900 72px ${DISPLAY}`
  const word = 'DuoFit'
  const wordW = ctx.measureText(word).width
  const logoW = logo ? 112 : 0
  const logoH = logo ? (logo.height / logo.width) * logoW : 0
  const gap = logo ? 20 : 0
  const startX = (W - (logoW + gap + wordW)) / 2
  if (logo) ctx.drawImage(logo, startX, top + 60 - logoH / 2, logoW, logoH)
  ctx.textAlign = 'left'
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(word, startX + logoW + gap, top + 64)
  ctx.textAlign = 'center'
  ctx.font = `400 36px ${BODY}`
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.fillText('Desafio fitness a dois', W / 2, top + 150)
  return top
}

/** Placar no pé do cartão branco: cada pessoa com a sua cor e os seus pontos. */
function drawScores(ctx: CanvasRenderingContext2D, input: ShareCardInput, x: number, y: number, w: number) {
  const players = input.players.slice(0, 2)
  const colW = w / Math.max(players.length, 1)
  players.forEach((player, i) => {
    const cx = x + colW * i + colW / 2
    const color = PLAYER_COLOR[player.color]
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `800 38px ${DISPLAY}`
    const name = wrapLines(ctx, player.name, colW - 90, 1)[0] ?? ''
    const nameW = ctx.measureText(name).width
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(cx - nameW / 2 - 24, y + 24, 12, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = COLORS.text
    ctx.fillText(name, cx + 12, y + 24)
    ctx.font = `900 76px ${DISPLAY}`
    ctx.fillStyle = color
    ctx.fillText(formatNumber(player.points), cx, y + 104)
    ctx.font = `700 30px ${BODY}`
    ctx.fillStyle = COLORS.muted
    ctx.fillText('pontos', cx, y + 160)
  })
  // Divisória entre os dois.
  if (players.length === 2) {
    ctx.strokeStyle = COLORS.stroke
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(x + w / 2, y + 10)
    ctx.lineTo(x + w / 2, y + 170)
    ctx.stroke()
  }
}

/** Desenha o card e devolve o PNG. */
export async function renderShareCard(input: ShareCardInput): Promise<Blob> {
  const artUrl = input.art.kind === 'medal' ? (medalUrl(input.art.key) ?? goalReachedUrl) : goalReachedUrl
  const [art, logo] = await Promise.all([loadImage(artUrl), loadImage(logoUrl).catch(() => null), loadFonts()])

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponível')

  drawBackground(ctx)
  const headerBottom = drawHeader(ctx, input)
  const footerTop = drawFooter(ctx, logo)

  // Cartão branco: mede o conteúdo antes, para centralizar entre o topo e o rodapé.
  const cardX = 90
  const cardW = W - cardX * 2
  const innerW = cardW - 120
  const isMedal = input.art.kind === 'medal'
  ctx.font = `900 72px ${DISPLAY}`
  const titleLines = wrapLines(ctx, input.title, innerW, 2)
  ctx.font = `400 38px ${BODY}`
  const subtitleLines = input.subtitle ? wrapLines(ctx, input.subtitle, innerW, 3) : []
  const scoresH = 190
  const textH =
    40 +
    titleLines.length * 84 +
    (subtitleLines.length ? 20 + subtitleLines.length * 52 : 0) +
    56 +
    (input.totalLine ? 70 : 0) +
    scoresH
  const space = footerTop - headerBottom
  // A arte ocupa o que sobra (título longo = arte um pouco menor).
  const maxArtW = isMedal ? 420 : 600
  const maxArtH = space - 80 - 120 - textH
  const artW = Math.max(240, Math.min(maxArtW, (maxArtH * art.width) / art.height))
  const artH = (art.height / art.width) * artW
  const cardH = artH + textH + 120
  const cardY = headerBottom + Math.max(40, (space - cardH) / 2)

  // Base "tátil" do cartão (como os cards do app) e o cartão em si.
  ctx.fillStyle = 'rgba(25,28,29,0.22)'
  roundRect(ctx, cardX, cardY + 18, cardW, cardH, 72)
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  roundRect(ctx, cardX, cardY, cardW, cardH, 72)
  ctx.fill()

  let y = cardY + 60
  ctx.drawImage(art, (W - artW) / 2, y, artW, artH)
  y += artH + 40

  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = COLORS.text
  ctx.font = `900 72px ${DISPLAY}`
  titleLines.forEach((line) => {
    ctx.fillText(line, W / 2, y)
    y += 84
  })
  if (subtitleLines.length) {
    y += 20
    ctx.font = `400 38px ${BODY}`
    ctx.fillStyle = COLORS.muted
    subtitleLines.forEach((line) => {
      ctx.fillText(line, W / 2, y)
      y += 52
    })
  }

  y += 28
  ctx.strokeStyle = COLORS.stroke
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(cardX + 60, y)
  ctx.lineTo(cardX + cardW - 60, y)
  ctx.stroke()
  y += 28

  if (input.totalLine) {
    ctx.textBaseline = 'middle'
    ctx.font = `900 44px ${DISPLAY}`
    ctx.fillStyle = COLORS.purple
    ctx.fillText(input.totalLine, W / 2, y + 30)
    y += 70
  }
  drawScores(ctx, input, cardX + 60, y, innerW)

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Falha ao gerar a imagem'))), 'image/png'),
  )
}

/**
 * Abre a folha de compartilhar do celular com a imagem (Instagram, WhatsApp…).
 * Onde não dá para compartilhar arquivo (a maioria dos computadores), baixa o PNG.
 */
export async function shareCardImage(blob: Blob, fileName: string, text: string): Promise<ShareOutcome> {
  const file = new File([blob], `${fileName}.png`, { type: 'image/png' })
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text })
      return 'shared'
    } catch (error) {
      // Fechou a folha sem escolher nada: não é erro.
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      // Outros (ex.: o navegador perdeu o "toque" do usuário): cai no download.
    }
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'downloaded'
}
