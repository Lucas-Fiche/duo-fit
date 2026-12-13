import { Camera, ImagePlus, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Button, ErrorMessage, Spinner } from '@/components/ui'
import { PROOF_LABELS } from '@/constants/activities'
import { compressImage } from '@/lib/image'
import type { ProofType } from '@/types/domain'

type Props = {
  proof: ProofType
  onChange: (photo: File | null) => void
  /** Avisa o pai enquanto a compressão roda (para travar o botão Publicar). */
  onCompressingChange: (isCompressing: boolean) => void
}

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`
}

/**
 * Área "Comprovação".
 *  - Foto na hora → input com capture="environment" (abre a câmera traseira direto)
 *  - Foto/Print   → câmera ou galeria
 *  - Sem foto     → foto opcional da galeria
 * A imagem é comprimida assim que escolhida, antes de qualquer upload.
 *
 * O pai usa key={activity.id}, então ao trocar de atividade este componente
 * é recriado e a foto anterior some junto.
 */
export function ProofPicker({ proof, onChange, onCompressingChange }: Props) {
  const cameraInput = useRef<HTMLInputElement>(null)
  const galleryInput = useRef<HTMLInputElement>(null)
  const [isCompressing, setIsCompressing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Foto comprimida + URL temporária (blob:) para a pré-visualização.
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null)
  const previewUrlRef = useRef<string | null>(null)

  // Ao sair da tela, libera a memória da última pré-visualização.
  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
  }, [])

  /** Troca a foto atual, liberando a URL da anterior. */
  function replacePhoto(file: File | null) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    const url = file ? URL.createObjectURL(file) : null
    previewUrlRef.current = url
    setPreview(file && url ? { file, url } : null)
    onChange(file)
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // permite escolher o mesmo arquivo de novo
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Escolha um arquivo de imagem.')
      return
    }

    setError(null)
    setIsCompressing(true)
    onCompressingChange(true)
    try {
      replacePhoto(await compressImage(file))
    } catch {
      setError('Não foi possível processar essa imagem. Tente outra.')
    } finally {
      setIsCompressing(false)
      onCompressingChange(false)
    }
  }

  const ruleLabel = proof === 'none' ? 'Opcional' : PROOF_LABELS[proof]

  return (
    <section className="flex flex-col gap-3 rounded-lg bg-surface-container-lowest p-4 shadow-card" aria-labelledby="proof-title">
      <div className="flex items-center justify-between">
        <h2 id="proof-title" className="font-display text-title-md">
          Comprovação
        </h2>
        <span className="text-label-sm text-on-surface-variant">Regra: {ruleLabel}</span>
      </div>

      {/* Inputs invisíveis acionados pelos botões */}
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={handleFile} />
      <input ref={galleryInput} type="file" accept="image/*" hidden onChange={handleFile} />

      {isCompressing && (
        <div className="flex h-40 items-center justify-center gap-2 rounded-md bg-surface-container-low text-body-sm text-on-surface-variant">
          <Spinner className="size-4" /> Otimizando a foto…
        </div>
      )}

      {!isCompressing && preview && (
        <div className="relative overflow-hidden rounded-md">
          <img src={preview.url} alt="Pré-visualização da foto" className="max-h-72 w-full object-cover" />
          <span className="tabular absolute bottom-2 left-2 rounded-full bg-inverse-surface/80 px-2 py-0.5 text-label-sm text-white">
            {formatSize(preview.file.size)}
          </span>
          <button
            type="button"
            aria-label="Remover foto"
            onClick={() => replacePhoto(null)}
            className="absolute top-2 right-2 inline-flex size-8 items-center justify-center rounded-full bg-inverse-surface/80 text-white"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {!isCompressing && !preview && (
        <div className="flex flex-col gap-2">
          {proof !== 'none' && (
            <Button variant="outline" fullWidth leftIcon={<Camera className="size-4" />} onClick={() => cameraInput.current?.click()}>
              Tirar foto agora
            </Button>
          )}
          {proof !== 'live_photo' && (
            <Button
              variant="tonal"
              size="md"
              fullWidth
              leftIcon={<ImagePlus className="size-4" />}
              onClick={() => galleryInput.current?.click()}
            >
              {proof === 'none' ? 'Adicionar foto (opcional)' : 'Anexar print'}
            </Button>
          )}
        </div>
      )}

      <ErrorMessage message={error} />
    </section>
  )
}
