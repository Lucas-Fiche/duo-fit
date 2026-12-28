import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CircleCheck,
  History,
  LogOut,
  Ticket,
  Trophy,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { SplashScreen } from '@/components/brand/SplashScreen'
import { Logo } from '@/components/brand/Logo'
import { FlashMessage } from '@/components/layout/FlashMessage'
import { Button, Card, cardClasses, IconButton, TextField } from '@/components/ui'
import { CHALLENGE_MODES, creatableModes, freeModes } from '@/constants/challengeModes'
import { useUnseenResult } from '@/hooks/useChallengeResult'
import { useOngoingChallenges } from '@/hooks/useChallenges'
import { cn } from '@/lib/cn'
import { clearLobbyNotice, readLobbyNotice } from '@/lib/lobbyNotice'
import { extractCodeFromInviteLink, INVITE_CODE_MAX, isValidInviteCode, normalizeInviteCode } from '@/lib/inviteCode'
import { signOut } from '@/services/auth.service'

/**
 * Primeira tela após o login, para quem ainda não está em um desafio. Quem já
 * está em um chega aqui por "Seus desafios", para começar o do outro tipo.
 */
export function LobbyPage() {
  const navigate = useNavigate()
  // Aviso deixado por um cancelamento: aparece uma vez e some do storage.
  const [notice, setNotice] = useState(readLobbyNotice)
  useEffect(() => clearLobbyNotice(), [])
  const [code, setCode] = useState('')
  const [codeFromLink, setCodeFromLink] = useState(false)
  const unseenResult = useUnseenResult()
  const { data: ongoing = [] } = useOngoingChallenges()
  const current = ongoing[0]
  const [missingMode] = freeModes(ongoing)

  // Colou o link inteiro? Fica só o código. O resto fica como foi digitado:
  // um caractere inválido vira aviso embaixo do campo, nunca some calado.
  function changeCode(value: string) {
    const linkCode = extractCodeFromInviteLink(value)
    setCodeFromLink(linkCode !== null)
    setCode(linkCode ?? value.toUpperCase())
  }

  const normalized = normalizeInviteCode(code)
  const codeError = /[^A-Z0-9]/.test(normalized)
    ? 'O código tem só letras e números (ex.: FIT24K).'
    : normalized.length > INVITE_CODE_MAX
      ? `O código tem no máximo ${INVITE_CODE_MAX} caracteres.`
      : null
  const codeHelp = codeError ?? (codeFromLink ? 'Usamos o código que estava no link.' : null)

  function handleJoin(event: FormEvent) {
    event.preventDefault()
    if (isValidInviteCode(normalized)) navigate(`/convite/${normalized}`)
  }

  // Desafio acabou e a pessoa ainda não viu o resultado? Mostra antes do Lobby.
  // (Se a consulta falhar, segue para o Lobby normalmente.)
  if (unseenResult.isLoading) return <SplashScreen />
  if (unseenResult.data) return <Navigate to={`/resultado/${unseenResult.data}`} replace />

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-4 pt-6 pb-10">
      <header className="flex items-center justify-between">
        <Logo />
        {current ? (
          <IconButton label="Voltar ao desafio atual" onClick={() => navigate('/')}>
            <ArrowLeft className="size-5" />
          </IconButton>
        ) : (
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-on-surface-variant hover:text-primary"
          >
            <LogOut className="size-4" aria-hidden />
            Sair
          </button>
        )}
      </header>

      {/* Aviso de redirecionamento (ex.: abriu uma tela de desafio sem estar em um). */}
      <FlashMessage />

      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border-2 border-success-line bg-success-container p-3 text-on-success-container"
        >
          <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
          <span className="flex-1 font-display text-label-lg font-extrabold">{notice}</span>
          <button type="button" aria-label="Fechar aviso" onClick={() => setNotice(null)} className="-m-1 p-1">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}

      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[28px] leading-[34px] font-black tracking-tight text-balance text-on-surface">
          {current ? 'Bora para mais um desafio?' : 'Bora começar o desafio?'}
        </h1>
        {current && missingMode && (
          <p className="text-body-md text-on-surface-variant">
            Você já está em um {CHALLENGE_MODES[current.mode].label}. Aqui você começa um{' '}
            {CHALLENGE_MODES[missingMode].label}, e os dois seguem ao mesmo tempo.
          </p>
        )}
      </div>

      {/* Criar desafio (coral) */}
      {creatableModes(ongoing).length > 0 && (
        <Card className="flex flex-col gap-4">
          <LobbyCardHeader
            icon={Trophy}
            iconClass="bg-coral text-white"
            title="Criar novo desafio"
            body="Defina duração, recompensas e o catálogo de pontos. Depois é só mandar o convite."
          />
          <Button fullWidth onClick={() => navigate('/desafio/novo')} leftIcon={<ArrowRight className="size-4" />}>
            Criar desafio
          </Button>
        </Card>
      )}

      {/* Entrar com código (turquesa) */}
      <Card className="flex flex-col gap-4">
        <LobbyCardHeader
          icon={Ticket}
          iconClass="bg-teal-accent text-white"
          title="Entrar com código de convite"
          body="Alguém já criou? Digite o código que você recebeu."
        />
        <form onSubmit={handleJoin} className="flex flex-col gap-1.5">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <TextField
                aria-label="Código de convite"
                placeholder="Ex.: FIT24K"
                value={code}
                onChange={(e) => changeCode(e.target.value)}
                autoCapitalize="characters"
                autoComplete="off"
                aria-invalid={codeError !== null}
                aria-describedby="invite-code-help"
                className="font-mono tracking-widest uppercase"
              />
            </div>
            <Button type="submit" variant="secondary" disabled={!isValidInviteCode(normalized)} className="h-12">
              Entrar
            </Button>
          </div>
          {/* Fora da linha do campo, para o botão continuar alinhado a ele. */}
          <p
            id="invite-code-help"
            aria-live="polite"
            className={cn('text-body-sm', codeError ? 'text-error' : 'text-on-surface-variant')}
          >
            {codeHelp}
          </p>
        </form>
      </Card>

      {/* Mesmo estilo das linhas de menu do Perfil. */}
      <Link
        to="/historico"
        className={cardClasses({
          className: 'group flex items-center gap-3 p-3 font-display text-title-md tracking-tight text-on-surface',
        })}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-container-low text-on-surface-variant">
          <History className="size-5" aria-hidden />
        </span>
        <span className="flex-1 group-hover:underline">Ver desafios anteriores</span>
        <ChevronRight className="size-5 text-on-surface-variant" aria-hidden />
      </Link>
    </main>
  )
}

/** Ícone redondo e colorido + título e explicação dos dois caminhos do Lobby. */
function LobbyCardHeader({
  icon: Icon,
  iconClass,
  title,
  body,
}: {
  icon: LucideIcon
  iconClass: string
  title: string
  body: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className={cn('inline-flex size-11 shrink-0 items-center justify-center rounded-full', iconClass)}>
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="text-headline-md tracking-tight">{title}</h2>
        <p className="text-body-sm text-on-surface-variant">{body}</p>
      </div>
    </div>
  )
}
