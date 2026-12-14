import { MapPinOff } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { Button, Card } from '@/components/ui'

/**
 * Rota que não existe (link quebrado ou URL digitada errada). Antes ia
 * direto para o início sem explicação; agora diz o que aconteceu.
 */
export function NotFoundPage() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <Logo className="self-center" />
      <Card className="flex flex-col items-center gap-3 px-6 py-8 text-center">
        <span className="mb-1 flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
          <MapPinOff className="size-8" aria-hidden />
        </span>
        <p aria-hidden className="tabular font-display text-[44px] leading-none font-black text-primary">
          404
        </p>
        <h1 className="font-display text-headline-md tracking-tight">Página não encontrada</h1>
        <p className="text-body-sm text-on-surface-variant">
          O endereço <span className="font-mono break-all text-on-surface">{pathname}</span> não existe no DuoFit.
          Confira o link ou volte para o início.
        </p>
        <Button fullWidth className="mt-2" onClick={() => navigate('/', { replace: true })}>
          Ir para o início
        </Button>
      </Card>
    </main>
  )
}
