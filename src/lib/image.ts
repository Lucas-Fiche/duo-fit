import type imageCompressionLib from 'browser-image-compression'
// O ?url faz o Vite publicar o script junto com o app e devolver o endereço dele.
import compressionLibPath from 'browser-image-compression/dist/browser-image-compression.js?url'

const compressionLibUrl = new URL(compressionLibPath, window.location.origin).href

/**
 * Baixa a biblioteca. É o mesmo arquivo que o Web Worker carrega (`libURL`), para
 * o app não publicar duas cópias dela; esse formato se registra em globalThis.
 */
async function loadCompressionLib(): Promise<typeof imageCompressionLib> {
  await import(/* @vite-ignore */ compressionLibUrl)
  return (globalThis as unknown as { imageCompression: typeof imageCompressionLib }).imageCompression
}

/**
 * Comprime a foto no navegador antes do upload.
 * Fotos de celular (3–8 MB) viram ~200 KB, economizando dados móveis e
 * espaço no Storage. 1080px é a largura real do card do Feed num celular
 * de tela 3x (~360pt × 3), então não se perde nitidez e o Feed carrega mais
 * rápido. Usamos JPEG porque alguns iPhones antigos não conseguem gerar WebP
 * no navegador.
 * A biblioteca (~50 KB) só é baixada na primeira foto escolhida, para não
 * pesar na abertura do app. O PWA já guarda esse pedaço em cache, então
 * funciona offline também.
 */
type CompressOptions = { maxSizeMB?: number; maxWidthOrHeight?: number }

export async function compressImage(
  file: File,
  { maxSizeMB = 0.2, maxWidthOrHeight = 1080 }: CompressOptions = {},
): Promise<File> {
  const imageCompression = await loadCompressionLib()
  return imageCompression(file, {
    maxSizeMB,
    maxWidthOrHeight,
    fileType: 'image/jpeg',
    initialQuality: 0.8,
    // A foto é sempre redesenhada num canvas e salva de novo como JPEG, o que
    // descarta os metadados EXIF (localização GPS, modelo do aparelho...).
    // Deixamos explícito para ninguém ligar isso por engano.
    preserveExif: false,
    // Comprime num Web Worker para não travar a tela. Por padrão a biblioteca
    // baixaria o script do worker de uma CDN; aqui ele vem do próprio app
    // (funciona offline e não faz requisição a terceiros).
    useWebWorker: true,
    libURL: compressionLibUrl,
  })
}
