import { Check, Copy, Share2 } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import type { ButtonVariant } from '@/components/ui/buttonStyles'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { cn } from '@/lib/cn'
import { buildInviteLink } from '@/lib/inviteCode'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { PartnerColor } from '@/types/domain'

const BUTTON_VARIANT: Record<PartnerColor, ButtonVariant> = { coral: 'primary', teal: 'secondary', blue: 'blue' }

/** Convite de quem ainda não tem cor (o casal adversário). */
const NEUTRAL = { border: 'border-outline', softBg: 'bg-surface-container-low', text: 'text-on-surface' }

type Props = {
  code: string
  /** Para quem é o convite, quando a tela tem mais de um. */
  description?: string
  /** Texto do botão (ex.: "Convidar casal adversário"). */
  label: string
  /** Mensagem que vai junto com o link. */
  message: string
  /** Cor de quem convida. Sem cor = neutro (o casal adversário ainda vai escolher a dele). */
  color?: PartnerColor
}

/** Um convite da sala de espera: o código (toque para copiar) e o botão de compartilhar o link. */
export function InviteCard({ code, description, label, message, color }: Props) {
  const styles = color ? PARTNER_STYLES[color] : NEUTRAL
  const { copied, copy } = useCopyFeedback()

  async function handleShare() {
    const url = buildInviteLink(code)
    // Web Share API abre o menu nativo (WhatsApp etc.) no celular.
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Convite DuoFit', text: `${message} Código: ${code}`, url })
        return
      } catch {
        // Usuário fechou o menu: segue para copiar o link.
      }
    }
    // Sem permissão de área de transferência: o código continua visível na tela.
    await copy(url)
  }

  return (
    <Card className="flex flex-col gap-4">
      {description && <p className="text-body-sm text-on-surface-variant">{description}</p>}
      {/* Borda tracejada: lembra um "ingresso" para entregar a quem vai entrar. */}
      <button
        type="button"
        onClick={() => void copy(code)}
        className={cn(
          'flex items-center justify-center gap-3 rounded-md border-2 border-dashed py-4 transition-transform duration-[120ms] active:scale-[0.98]',
          styles.border,
          styles.softBg,
          styles.text,
        )}
        aria-label={`Copiar código de convite ${code}`}
      >
        <span className="font-mono text-display-md tracking-[0.2em]">#{code}</span>
        {copied ? <Check className="size-5 text-success" /> : <Copy className="size-5" />}
      </button>
      <Button
        fullWidth
        variant={color ? BUTTON_VARIANT[color] : 'tonal'}
        onClick={() => void handleShare()}
        leftIcon={<Share2 className="size-4" />}
      >
        {copied ? 'Copiado!' : label}
      </Button>
    </Card>
  )
}
