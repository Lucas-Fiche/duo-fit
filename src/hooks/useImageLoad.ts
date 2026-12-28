import { useState } from 'react'

/**
 * Carregamento de uma <img>, para entrar com um fade quando a foto chega:
 * espalhe `imgProps` na imagem e use `status`. Se o endereço mudar, dê uma `key`
 * ao componente (o estado recomeça).
 */
export function useImageLoad() {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')

  // Foto que já estava no cache do navegador pode terminar de carregar antes
  // do React ligar o onLoad; o ref confere isso logo que a <img> é criada.
  function checkCached(img: HTMLImageElement | null) {
    if (img?.complete && img.naturalWidth > 0) setStatus('loaded')
  }

  return {
    status,
    imgProps: { ref: checkCached, onLoad: () => setStatus('loaded'), onError: () => setStatus('error') },
  }
}
