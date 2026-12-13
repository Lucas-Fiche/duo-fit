import { AppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'

const CHECKIN_BUCKET = 'checkin-photos'

/**
 * Envia a foto (já comprimida) para o bucket privado.
 * Caminho: {desafio}/{usuário}/{uuid}.jpg — as policies do Storage só
 * deixam gravar na pasta do próprio usuário.
 */
export async function uploadCheckInPhoto(challengeId: string, userId: string, file: File): Promise<string> {
  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${challengeId}/${userId}/${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage.from(CHECKIN_BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  })
  if (error) throw new AppError('Não foi possível enviar a foto. Verifique sua conexão e tente de novo.')
  return path
}

/** Remove uma foto (usado para limpar se o check-in falhar depois do upload). */
export async function removeCheckInPhoto(path: string): Promise<void> {
  await supabase.storage.from(CHECKIN_BUCKET).remove([path])
}
