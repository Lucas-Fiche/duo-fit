import { useState } from 'react'

export type FieldErrors<K extends string> = Partial<Record<K, string>>

/**
 * Validação de formulário com mensagens embaixo de cada campo (no lugar do
 * balão nativo do navegador, que muda de um aparelho para outro e às vezes
 * nem aparece no app instalado).
 *
 * - Antes do 1º envio, nenhum erro aparece.
 * - Depois dele, os erros são recalculados a cada digitação: o que foi
 *   corrigido some sozinho.
 * - `check()` valida, leva o foco ao primeiro campo com erro e diz se pode enviar.
 *
 * `fieldIds` liga cada campo ao id do <input>, na ordem em que aparecem na tela.
 */
export function useFieldValidation<K extends string>(validate: () => FieldErrors<K>, fieldIds: Record<K, string>) {
  const [submitted, setSubmitted] = useState(false)
  const errors: FieldErrors<K> = submitted ? validate() : {}

  function check(): boolean {
    setSubmitted(true)
    const current = validate()
    const first = (Object.keys(fieldIds) as K[]).find((field) => current[field])
    if (!first) return true
    const input = document.getElementById(fieldIds[first])
    input?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    input?.focus({ preventScroll: true })
    return false
  }

  return { errors, check, reset: () => setSubmitted(false) }
}
