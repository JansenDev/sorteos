/** Segundos que pide un reto en su texto («durante 20 segundos», «por un minuto»), o null. */
export function secondsIn(text: string): number | null {
  const n = /(\d+)\s+segundos?\b/i.exec(text)
  if (n) return Number(n[1]) > 0 ? Math.min(Number(n[1]), 600) : null
  return /\bun minuto\b/i.test(text) ? 60 : null
}
