/** "Ana Paula Souza" → "Ana" (como o app chama cada pessoa nos textos). */
export function firstName(displayName: string): string {
  return displayName.split(' ')[0] ?? displayName
}
