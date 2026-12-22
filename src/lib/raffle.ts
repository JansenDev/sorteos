import { randomInt } from './random'
import { nameKey } from './list'

/**
 * Saca [count] ganadores distintos. Cada línea es un boleto: quien aparece más veces tiene más
 * oportunidades, pero gana una sola vez (al salir se quitan todos sus boletos).
 */
export function drawWinners(entries: readonly string[], count: number): string[] {
  const pool = entries.slice()
  const winners: string[] = []
  while (winners.length < count && pool.length > 0) {
    const winner = pool[randomInt(pool.length)]
    winners.push(winner)
    const key = nameKey(winner)
    for (let i = pool.length - 1; i >= 0; i--) if (nameKey(pool[i]) === key) pool.splice(i, 1)
  }
  return winners
}
