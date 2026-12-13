import imageCompression from 'browser-image-compression'

/**
 * Comprime a foto no navegador antes do upload.
 * Fotos de celular (3–8 MB) viram ~300 KB em WebP, economizando
 * dados móveis e espaço no Storage.
 */
export async function compressImage(file: File): Promise<File> {
  return imageCompression(file, {
    maxSizeMB: 0.4,
    maxWidthOrHeight: 1600,
    fileType: 'image/webp',
    initialQuality: 0.8,
    useWebWorker: true,
  })
}
