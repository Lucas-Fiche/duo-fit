import { useEffect, useState } from 'react'
import { ProgressBar } from '@/components/ui'

/**
 * Quanto da página já foi rolado (0–100, inteiro), para a barrinha do topo.
 * Mede no máximo uma vez por quadro e só re-renderiza quando o número muda.
 */
function useScrollProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    let frame = 0
    function measure() {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.round((window.scrollY / max) * 100) : 100)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  return progress
}

/** Barra de progresso da configuração. Isolada para a rolagem não redesenhar o formulário inteiro. */
export function ScrollProgressBar() {
  const progress = useScrollProgress()
  return <ProgressBar value={progress} max={100} tone="coral" label="Progresso da configuração" className="h-2.5" />
}
