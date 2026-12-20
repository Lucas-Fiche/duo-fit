import { Check, Share2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import type { ButtonVariant } from '@/components/ui/buttonStyles'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useScoreboard } from '@/hooks/useChallengeData'
import { firstName } from '@/lib/names'
import type { ShareCardContent, ShareCardInput } from './shareCardTypes'

type ShareButtonProps = {
  label: string
  content: ShareCardContent
  /** Linha extra do card (ex.: total da meta cooperativa). */
  totalLine?: string
  /** Texto que acompanha a imagem no app escolhido (WhatsApp, Instagram…). */
  shareText: string
  /**
   * Gera a imagem assim que o botão aparece (modais de comemoração). O
   * compartilhar do celular só abre se for chamado logo depois do toque:
   * com a imagem pronta, não há espera entre o toque e a folha do sistema.
   */
  prepareOnMount?: boolean
  variant?: ButtonVariant
  className?: string
}

/** O módulo do desenho (canvas) só é baixado na primeira vez que alguém compartilha. */
const loadRenderer = () => import('./renderShareCard')

/** Monta o card com o nome do desafio e o placar dos dois (eu primeiro). */
function useShareInput(content: ShareCardContent, totalLine?: string): ShareCardInput {
  const { challenge, me, partner } = useChallenge()
  const { data: scores } = useScoreboard()
  const pointsOf = (userId: string) => scores?.find((entry) => entry.userId === userId)?.points ?? 0
  const players = [me, partner]
    .filter((member) => member !== null)
    .map((member) => ({
      name: firstName(member.profile.display_name),
      points: pointsOf(member.user_id),
      color: member.color,
    }))
  return { ...content, challengeName: challenge.name, players, totalLine }
}

/**
 * "Compartilhar conquista" (ícone de compartilhar): gera o card 9:16 e abre o compartilhar do
 * celular; sem suporte a arquivos (computador), baixa o PNG.
 */
export function ShareButton({
  label,
  content,
  totalLine,
  shareText,
  prepareOnMount = false,
  variant = 'cooperative',
  className,
}: ShareButtonProps) {
  const inputKey = JSON.stringify(useShareInput(content, totalLine))
  // Imagem pronta (ou a caminho) para o card atual; refeita se o conteúdo mudar.
  const prepared = useRef<{ key: string; blob: Promise<Blob> } | null>(null)
  const [status, setStatus] = useState<'idle' | 'working' | 'downloaded' | 'error'>('idle')

  // A chave (JSON) é a própria entrada: prepare só muda quando o card muda.
  const prepare = useCallback((): Promise<Blob> => {
    if (prepared.current?.key !== inputKey) {
      const cardInput = JSON.parse(inputKey) as ShareCardInput
      const blob = loadRenderer().then(({ renderShareCard }) => renderShareCard(cardInput))
      // Falhou? Na próxima tentativa, gera de novo.
      blob.catch(() => {
        if (prepared.current?.blob === blob) prepared.current = null
      })
      prepared.current = { key: inputKey, blob }
    }
    return prepared.current.blob
  }, [inputKey])

  useEffect(() => {
    if (prepareOnMount) prepare().catch(() => {})
  }, [prepareOnMount, prepare])

  async function handleClick() {
    setStatus('working')
    try {
      const [{ shareCardImage }, blob] = await Promise.all([loadRenderer(), prepare()])
      const outcome = await shareCardImage(blob, content.fileName, shareText)
      setStatus(outcome === 'downloaded' ? 'downloaded' : 'idle')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Button
        variant={variant}
        fullWidth
        className={className}
        isLoading={status === 'working'}
        onClick={handleClick}
        // Começa a gerar já no toque (antes do "click"), para ganhar tempo.
        onPointerDown={() => prepare().catch(() => {})}
      >
        {status === 'downloaded' ? (
          <>
            <Check className="size-4" aria-hidden /> Imagem salva!
          </>
        ) : (
          <>
            <Share2 className="size-4" aria-hidden /> {label}
          </>
        )}
      </Button>
      {status === 'error' && (
        <p role="alert" className="text-center text-body-sm text-error">
          Não deu para gerar a imagem. Tente de novo.
        </p>
      )}
    </div>
  )
}
