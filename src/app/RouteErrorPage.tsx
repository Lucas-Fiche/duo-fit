import { CloudOff, TriangleAlert } from 'lucide-react'
import { useRouteError } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { Button, Card } from '@/components/ui'

/**
 * Falha ao baixar o código de uma tela (sem internet, ou o app foi
 * atualizado e o arquivo antigo não existe mais). Os navegadores usam
 * mensagens diferentes para o mesmo problema.
 */
function isChunkLoadError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  return /dynamically imported module|module script failed|Importing a module script|Load failed|Failed to fetch/i.test(
    message,
  )
}

/**
 * Tela de erro inesperado de qualquer rota. Substitui a tela padrão do
 * React Router (em inglês, feita para desenvolvedores) por uma mensagem
 * amigável e um botão para recarregar o app.
 */
export function RouteErrorPage() {
  const error = useRouteError()
  const chunk = isChunkLoadError(error)
  const Icon = chunk ? CloudOff : TriangleAlert

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <Logo className="self-center" />
      <Card className="flex flex-col items-center gap-3 px-6 py-8 text-center">
        <span className="mb-1 flex size-16 items-center justify-center rounded-full bg-error-container text-error">
          <Icon className="size-8" aria-hidden />
        </span>
        <h1 className="font-display text-headline-md tracking-tight">
          {chunk ? 'Não foi possível abrir essa tela' : 'Algo deu errado'}
        </h1>
        <p className="text-body-sm text-on-surface-variant">
          {chunk
            ? 'Confira sua conexão. Se o DuoFit acabou de ser atualizado, recarregar resolve.'
            : 'Tivemos um problema inesperado. Recarregue o app para continuar de onde parou.'}
        </p>
        {/* Recarregar busca a versão mais nova do app e refaz tudo do zero. */}
        <Button fullWidth className="mt-2" onClick={() => window.location.reload()}>
          Recarregar o app
        </Button>
      </Card>
    </main>
  )
}
