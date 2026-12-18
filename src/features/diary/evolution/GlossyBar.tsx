import { useId } from 'react'
import type { BarShapeProps } from 'recharts'

/** Raio máximo do topo (cápsula) e da base (quase reta, ancorada no eixo 0). */
const TOP_RADIUS_MAX = 10
const BASE_RADIUS = 2
/** Relevo: faixa escura na base (3px) e na lateral direita (2px), como o "chão" das barras da Home. */
const BASE_SHADE = 3
const SIDE_SHADE = 2
const SHADE_COLOR = 'rgba(0, 0, 0, 0.12)'
/** Brilho: fio branco translúcido perto da lateral esquerda. */
const GLOSS_OPACITY = 0.3
const GLOSS_MIN_HEIGHT = 14
const GLOSS_MIN_WIDTH = 8

/** Contorno da barra: topo arredondado em `top`, base em `base` (cada um limitado à metade da altura). */
function barPath(x: number, y: number, width: number, height: number, top: number, base: number) {
  const right = x + width
  const bottom = y + height
  return [
    `M${x},${bottom - base}`,
    `L${x},${y + top}`,
    `Q${x},${y} ${x + top},${y}`,
    `L${right - top},${y}`,
    `Q${right},${y} ${right},${y + top}`,
    `L${right},${bottom - base}`,
    `Q${right},${bottom} ${right - base},${bottom}`,
    `L${x + base},${bottom}`,
    `Q${x},${bottom} ${x},${bottom - base}`,
    'Z',
  ].join(' ')
}

/**
 * Barra vertical dos gráficos da Evolução com o acabamento 3D das barras da
 * Home (Meta Cooperativa e cabo de guerra): corpo sólido na cor da pessoa,
 * relevo escuro na base e na lateral direita e um fio de brilho à esquerda.
 * Tudo fica recortado pelo contorno (clipPath), então nada vaza dos cantos.
 *
 * Use via `shape={(props) => <GlossyBar {...props} />}` no <Bar /> do recharts
 * (o wrapper é preciso porque o componente usa hook).
 */
export function GlossyBar({ x, y, width, height, fill }: BarShapeProps) {
  const clipId = useId()
  // Valor 0 (ou barra sem tamanho): não desenha nada, nem um "toquinho".
  if (!(width > 0) || !(height > 0)) return null

  // Barras baixas ou estreitas: raios limitados para a forma nunca distorcer.
  const top = Math.min(width / 2, height / 2, TOP_RADIUS_MAX)
  const base = Math.min(BASE_RADIUS, height - top, width / 2)
  const path = barPath(x, y, width, height, top, base)

  // Brilho proporcional à largura (2–4px), afastado do topo e da base.
  const glossWidth = Math.min(4, Math.max(2, width * 0.16))
  const glossX = x + Math.max(2, width * 0.18)
  const glossTop = y + Math.max(3, top * 0.6)
  const glossHeight = height - (glossTop - y) - BASE_SHADE - 3
  const showGloss = width >= GLOSS_MIN_WIDTH && height >= GLOSS_MIN_HEIGHT && glossHeight > 0

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x={x} y={y} width={width} height={height} fill={fill} />
        <rect x={x + width - SIDE_SHADE} y={y} width={SIDE_SHADE} height={height} fill={SHADE_COLOR} />
        <rect x={x} y={y + height - BASE_SHADE} width={width} height={BASE_SHADE} fill={SHADE_COLOR} />
        {showGloss && (
          <rect
            x={glossX}
            y={glossTop}
            width={glossWidth}
            height={glossHeight}
            rx={glossWidth / 2}
            fill="#ffffff"
            fillOpacity={GLOSS_OPACITY}
          />
        )}
      </g>
    </g>
  )
}
