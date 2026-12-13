import { ArrowLeft, CalendarDays, Hourglass, UserRound } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { LogoMark } from '@/components/brand/Logo'
import { Button, Card, ErrorMessage, Spinner } from '@/components/ui'
import { useInvitePreview, useJoinChallenge } from '@/hooks/useChallenges'
import { formatDateBR } from '@/lib/dates'
import { getErrorMessage } from '@/lib/errors'

/** /convite/:code — mostra de quem é o convite e confirma a entrada. */
export function JoinChallengePage() {
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const preview = useInvitePreview(code)
  const join = useJoinChallenge()

  function handleJoin() {
    join.mutate(code, {
      // Recarregado o desafio atual, o ChallengeGate leva para a Home.
      onSuccess: () => navigate('/', { replace: true }),
    })
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-6 pb-10">
      <Link to="/lobby" className="inline-flex items-center gap-1 text-label-lg text-on-surface-variant">
        <ArrowLeft className="size-4" aria-hidden /> Voltar
      </Link>

      {preview.isLoading && (
        <div className="flex justify-center py-16">
          <Spinner className="size-8 text-primary" />
        </div>
      )}

      {preview.error && <ErrorMessage message={getErrorMessage(preview.error)} />}

      {preview.data === null && (
        <Card className="flex flex-col items-center gap-2 py-8 text-center">
          <p className="font-display text-title-md">Código inválido</p>
          <p className="text-body-sm text-on-surface-variant">
            Não encontramos nenhum desafio com o código <span className="font-mono">{code}</span>. Confira com seu parceiro.
          </p>
        </Card>
      )}

      {preview.data && (
        <Card className="flex flex-col items-center gap-4 p-6 text-center">
          <LogoMark className="size-16" />
          <div className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-variant">Convite para o desafio</span>
            <h1 className="text-headline-lg">{preview.data.challengeName}</h1>
          </div>

          <ul className="flex w-full flex-col gap-2 rounded-md bg-surface-container-low p-3 text-left text-body-md">
            <li className="flex items-center gap-2">
              <UserRound className="size-4 text-teal-accent" aria-hidden />
              Criado por <strong>{preview.data.creatorName}</strong>
            </li>
            <li className="flex items-center gap-2">
              <CalendarDays className="size-4 text-teal-accent" aria-hidden />
              Começa em {formatDateBR(preview.data.startDate)}
            </li>
            <li className="flex items-center gap-2">
              <Hourglass className="size-4 text-teal-accent" aria-hidden />
              {preview.data.durationDays} dias de desafio
            </li>
          </ul>

          {preview.data.isOpen ? (
            <>
              <ErrorMessage message={join.error ? getErrorMessage(join.error) : null} />
              <Button variant="secondary" fullWidth isLoading={join.isPending} onClick={handleJoin}>
                Entrar no desafio
              </Button>
            </>
          ) : (
            <ErrorMessage message="Este desafio já está completo ou foi cancelado." />
          )}
        </Card>
      )}
    </main>
  )
}
