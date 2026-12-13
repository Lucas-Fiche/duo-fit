/**
 * Geometria da rampa do medidor de esforço, num SVG de tamanho fixo
 * (viewBox) que escala por igual: assim os cantos arredondados não
 * deformam em telas mais largas.
 */
export const RAMP = { width: 340, height: 108, gap: 10, minHeight: 30, maxHeight: 104, radius: 10 }

export const EFFORT_LEVELS = [
  { label: 'Leve', description: 'Tranquilo, dá para conversar normalmente' },
  { label: 'Moderado', description: 'Esquentou, mas ainda confortável' },
  { label: 'Puxado', description: 'Respiração forte, conversa curta' },
  { label: 'Intenso', description: 'Difícil de manter, poucas palavras' },
  { label: 'Máximo', description: 'Dei tudo que eu tinha' },
]

const barWidth = (RAMP.width - RAMP.gap * (EFFORT_LEVELS.length - 1)) / EFFORT_LEVELS.length

/** Altura da rampa num ponto x (sobe em linha reta da esquerda para a direita). */
const rampHeight = (x: number) => RAMP.minHeight + ((RAMP.maxHeight - RAMP.minHeight) * x) / RAMP.width

/** Posição horizontal da barra (0 = primeira). */
export function barBounds(index: number) {
  const x0 = index * (barWidth + RAMP.gap)
  return { x0, x1: x0 + barWidth, center: x0 + barWidth / 2 }
}

type Point = [number, number]

/**
 * Polígono com cantos arredondados: em cada vértice, recua `radius` pelas
 * duas arestas e liga os pontos com uma curva que usa o vértice como guia.
 */
function roundedPolygon(points: Point[], radius: number): string {
  const n = points.length
  const toward = ([ax, ay]: Point, [bx, by]: Point, dist: number): Point => {
    const length = Math.hypot(bx - ax, by - ay)
    const t = Math.min(dist / length, 0.5)
    return [ax + (bx - ax) * t, ay + (by - ay) * t]
  }
  const parts = points.map((point, i) => {
    const before = toward(point, points[(i - 1 + n) % n], radius)
    const after = toward(point, points[(i + 1) % n], radius)
    return `${i === 0 ? 'M' : 'L'}${before.join(' ')} Q${point.join(' ')} ${after.join(' ')}`
  })
  return `${parts.join(' ')} Z`
}

/** Caminho SVG de uma barra: topo inclinado seguindo a rampa. */
export function barPath(index: number): string {
  const { x0, x1 } = barBounds(index)
  const bottom = RAMP.height
  return roundedPolygon(
    [
      [x0, bottom - rampHeight(x0)],
      [x1, bottom - rampHeight(x1)],
      [x1, bottom],
      [x0, bottom],
    ],
    RAMP.radius,
  )
}

/** Nível (1 a 5) a partir da posição horizontal do dedo na rampa (0 a 1). */
export function levelFromRatio(ratio: number): number {
  const level = Math.floor(ratio * EFFORT_LEVELS.length) + 1
  return Math.min(EFFORT_LEVELS.length, Math.max(1, level))
}
