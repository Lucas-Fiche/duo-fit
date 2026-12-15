import { preload } from 'react-dom'
import { ACHIEVEMENTS } from '@/constants/achievements'

let started = false

/**
 * Deixa as 12 medalhas prontas antes de o Livro abrir (zero "piscada").
 *
 * - preload (React 19) põe um <link rel="preload" as="image"> no <head>:
 *   o navegador baixa (ou pega do cache do service worker) com prioridade.
 * - decode() já descompacta a imagem fora da tela, então ela aparece pronta
 *   no primeiro quadro em que for desenhada.
 *
 * Roda uma vez por sessão do app (as imagens ficam no cache depois disso).
 */
export function preloadMedals() {
  if (started) return
  started = true
  for (const { image } of ACHIEVEMENTS) {
    preload(image, { as: 'image', type: 'image/webp' })
    const img = new Image()
    img.src = image
    img.decode().catch(() => {
      // Sem rede ou imagem indisponível: o <img> tenta de novo ao abrir o Livro.
    })
  }
}
