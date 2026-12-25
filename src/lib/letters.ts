/** Abecedario español: 27 letras, con la Ñ después de la N. */
export const ALPHABET = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ']

/** Letras entre [from] y [to], incluidas las dos (da igual cuál va primero). */
export function letterRange(from: string, to: string): string[] {
  const a = ALPHABET.indexOf(from)
  const b = ALPHABET.indexOf(to)
  if (a < 0 || b < 0) return []
  return ALPHABET.slice(Math.min(a, b), Math.max(a, b) + 1)
}
