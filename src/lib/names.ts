/** "Ana Paula Souza" → "Ana" (como o app chama cada pessoa nos textos). */
export function firstName(displayName: string): string {
  // trim + \s+: espaços extras no começo ou no meio não geram nome vazio.
  return displayName.trim().split(/\s+/)[0] || displayName
}
