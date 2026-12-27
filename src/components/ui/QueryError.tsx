import { getErrorMessage } from '@/lib/errors'
import { Button } from './Button'
import { ErrorMessage } from './ErrorMessage'

type Props = {
  /** Resultado de um useQuery que falhou sem ter nada para mostrar. */
  query: { error: unknown; isFetching: boolean; refetch: () => unknown }
}

/**
 * A consulta falhou e não há dados guardados: explica e deixa tentar de novo.
 * Use só quando `query.data` está vazio: se há dados, mesmo antigos, mostrar
 * o que já se tem é melhor do que trocar a tela por um erro.
 */
export function QueryError({ query }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <ErrorMessage message={getErrorMessage(query.error)} />
      <Button variant="outline" size="md" fullWidth isLoading={query.isFetching} onClick={() => void query.refetch()}>
        Tentar de novo
      </Button>
    </div>
  )
}
