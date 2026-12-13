import { X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ComingSoon } from '@/components/layout/ComingSoon'
import { IconButton } from '@/components/ui'

// Próxima etapa: catálogo, Treino Junto, foto comprimida, esforço, legenda e Day Off.
export function NewCheckInPage() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto min-h-dvh max-w-md">
      <div className="flex justify-end px-4 pt-4">
        <IconButton label="Fechar" onClick={() => navigate(-1)}>
          <X className="size-5" />
        </IconButton>
      </div>
      <ComingSoon eyebrow="Registro diário" title="Novo Check-in" />
    </div>
  )
}
