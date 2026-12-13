/**
 * Validação de emoji. Um emoji pode ocupar vários caracteres (❤️ = 2,
 * 👨‍👩‍👧 = 8, bandeiras = 4), então contamos "grafemas": o que a pessoa vê
 * como um símbolo só.
 */
const segmenter = new Intl.Segmenter('pt-BR', { granularity: 'grapheme' })

// Aparece como emoji colorido: emoji "de nascença" (🍣 ☕), símbolo com o
// seletor de emoji U+FE0F (❤️ ✈️) ou bandeira (🇧🇷). Isso deixa de fora
// símbolos de texto como © e ™.
const EMOJI = /\p{Emoji_Presentation}|️|\p{Regional_Indicator}/u
// Letras, números (1️⃣ conta como número) e espaços nunca valem.
const TEXT = /[\p{L}\p{N}\s#*]/u

export function splitGraphemes(value: string): string[] {
  return Array.from(segmenter.segment(value), (part) => part.segment)
}

/** true só para exatamente 1 emoji, sem letras, números ou espaços. */
export function isSingleEmoji(value: string): boolean {
  const graphemes = splitGraphemes(value)
  if (graphemes.length !== 1) return false
  const [grapheme] = graphemes
  return EMOJI.test(grapheme) && !TEXT.test(grapheme)
}
