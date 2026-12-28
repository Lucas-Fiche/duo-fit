/** "Ana Paula Souza" → "Ana" (como o app chama cada pessoa nos textos). */
export function firstName(displayName: string): string {
  // trim + \s+: espaços extras no começo ou no meio não geram nome vazio.
  return displayName.trim().split(/\s+/)[0] || displayName
}

/** ["Ana", "Bia", "Caio"] → "Ana, Bia e Caio" */
export function joinNames(names: string[]): string {
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : (names[0] ?? '')
}

/** Nome do casal com "Casal" na frente ("Teste" → "Casal Teste"), sem repetir quando o nome já começa assim. */
export function coupleName(teamName: string): string {
  return /^casal\b/i.test(teamName.trim()) ? teamName : `Casal ${teamName}`
}
