import { ArrowRight, CircleCheck, History, LogOut, Ticket, Trophy, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { Button, Card, FullScreenLoader, TextField } from '@/components/ui'
import { useUnseenResult } from '@/hooks/useChallengeResult'
import { useMyProfile } from '@/hooks/useProfile'
import { clearLobbyNotice, readLobbyNotice } from '@/lib/lobbyNotice'
import { INVITE_CODE_LENGTH, normalizeInviteCode } from '@/services/challenges.service'
import { signOut } from '@/services/auth.service'

/** Primeira tela após o login, para quem ainda não está em um desafio. */
export function LobbyPage() {
  const navigate = useNavigate()
  // Aviso deixado por um cancelamento: aparece uma vez e some do storage.
  const [notice, setNotice] = useState(readLobbyNotice)
  useEffect(() => clearLobbyNotice(), [])
  const { data: profile } = useMyProfile()
  const [code, setCode] = useState('')
  const unseenResult = useUnseenResult()

  function handleJoin(event: FormEvent) {
    event.preventDefault()
    const normalized = normalizeInviteCode(code)
    if (normalized) navigate(`/convite/${normalized}`)
  }

  // Desafio acabou e a pessoa ainda não viu o resultado? Mostra antes do Lobby.
  // (Se a consulta falhar, segue para o Lobby normalmente.)
  if (unseenResult.isLoading) return <FullScreenLoader />
  if (unseenResult.data) return <Navigate to={`/resultado/${unseenResult.data}`} replace />

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-6 pb-10">
      <header className="flex items-center justify-between">
        <Logo />
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-1 text-label-sm text-on-surface-variant hover:text-primary"
        >
          <LogOut className="size-4" aria-hidden />
          Sair
        </button>
      </header>

      {notice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md bg-success-container px-3 py-2.5 text-body-sm text-on-success-container"
        >
          <CircleCheck className="mt-px size-4 shrink-0" aria-hidden />
          <span className="flex-1">{notice}</span>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={() => setNotice(null)}
            className="-m-1 p-1"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}

      <div className="flex flex-col gap-1 pt-2">
        <span className="text-label-sm text-on-surface-variant">Olá, {profile?.display_name ?? 'atleta'} 👋</span>
        <h1 className="text-headline-lg">Bora começar o desafio?</h1>
      </div>

      {/* Criar desafio (coral) */}
      <Card className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Trophy className="size-6" aria-hidden />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-title-md">Criar Novo Desafio</h2>
            <p className="text-body-sm text-on-surface-variant">
              Defina duração, recompensas e o catálogo de pontos. Depois é só mandar o convite para o seu parceiro.
            </p>
          </div>
        </div>
        <Button fullWidth onClick={() => navigate('/desafio/novo')} leftIcon={<ArrowRight className="size-4" />}>
          Criar desafio
        </Button>
      </Card>

      {/* Entrar com código (turquesa) */}
      <Card className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-secondary-soft text-secondary">
            <Ticket className="size-6" aria-hidden />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-title-md">Entrar com Código de Convite</h2>
            <p className="text-body-sm text-on-surface-variant">Seu parceiro já criou? Digite o código que você recebeu.</p>
          </div>
        </div>
        <form onSubmit={handleJoin} className="flex items-end gap-2">
          <div className="flex-1">
            <TextField
              aria-label="Código de convite"
              placeholder="Ex.: FIT24K"
              value={code}
              // Só letras e números: espaço ou "/" quebravam a rota do convite.
              onChange={(e) => setCode(normalizeInviteCode(e.target.value).slice(0, INVITE_CODE_LENGTH))}
              autoCapitalize="characters"
              autoComplete="off"
              className="font-mono tracking-widest uppercase"
            />
          </div>
          <Button type="submit" variant="secondary" disabled={!normalizeInviteCode(code)} className="h-11">
            Entrar
          </Button>
        </form>
      </Card>

      <Link
        to="/historico"
        className="inline-flex items-center justify-center gap-1.5 self-center text-label-lg text-on-surface-variant hover:text-primary"
      >
        <History className="size-4" aria-hidden />
        Ver desafios anteriores
      </Link>
    </main>
  )
}
