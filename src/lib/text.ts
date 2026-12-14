/**
 * Texto "comparável": sem acentos, minúsculo e sem espaços sobrando.
 * "  Natação " e "natacao" viram a mesma coisa (usado na busca do catálogo
 * e para achar atividades repetidas).
 */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // tira os acentos que o NFD separou da letra
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}
