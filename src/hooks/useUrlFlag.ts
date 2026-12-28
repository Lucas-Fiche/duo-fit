import { useSearchParams } from 'react-router'

/**
 * Folha aberta ou fechada guardada no endereço (ex.: "?livro=1"): outras telas
 * abrem direto nela por um link. Os outros parâmetros continuam como estão.
 */
export function useUrlFlag(name: string) {
  const [params, setParams] = useSearchParams()

  function setOpen(open: boolean) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (open) next.set(name, '1')
        else next.delete(name)
        return next
      },
      { replace: true },
    )
  }

  return [params.get(name) === '1', setOpen] as const
}
