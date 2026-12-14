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
      <div className="flex justify-center">
        <Logo />
      </div>
      <Card className="flex flex-col items-center gap-3 py-8 text-center">
        <MapPinOff className="size-10 text-on-surface-variant" aria-hidden />
        <h1 className="font-display text-title-md">Página não encontrada</h1>
        <p className="text-body-sm text-on-surface-variant">
          O endereço <span className="font-mono break-all">{pathname}</span> não existe no DuoFit. Confira o link ou volte
          para o início.
        </p>
        <Button onClick={() => navigate('/', { replace: true })}>Ir para o início</Button>
      </Card>
    </main>
  )
}
