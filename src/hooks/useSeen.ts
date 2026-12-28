import { useEffect, useRef, useState } from 'react'

/**
 * Fica verdadeiro quando o elemento aparece na tela pela 1ª vez (e não volta
 * atrás). Para animações que tocam uma vez: sem isso, a de um card lá embaixo
 * terminaria antes de alguém rolar até ele.
 */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    if (seen || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.4 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [seen])

  return [ref, seen] as const
}
