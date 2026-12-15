import { preload } from 'react-dom'

const started = new Set<string>()

/**
 * Deixa imagens prontas antes de a tela precisar delas (sem "piscar").
 *
 * - preload (React 19) põe um <link rel="preload" as="image"> no <head>:
 *   o navegador baixa (ou pega do cache) já, em paralelo com os dados.
 * - decode() descompacta a imagem fora da tela, então ela aparece pronta
 *   no primeiro quadro em que for desenhada.
 *
 * Cada endereço é preparado uma vez por sessão do app.
 */
export function preloadImages(urls: string[]) {
  for (const url of urls) {
    if (started.has(url)) continue
    started.add(url)
    preload(url, { as: 'image', type: 'image/webp' })
    const img = new Image()
    img.src = url
    img.decode().catch(() => {
      // Sem rede: a própria <img> tenta de novo quando aparecer na tela.
    })
  }
}
