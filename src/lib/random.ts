/**
 * Azar justo: todo sale del generador criptográfico del navegador (crypto.getRandomValues),
 * con descarte de valores para que ningún resultado tenga más probabilidad que otro.
 */

const TWO_32 = 0x1_0000_0000
const TWO_53 = 2 ** 53

/** Entero al azar en [0, max). Sirve hasta 2^53. */
export function randomInt(max: number): number {
  if (!Number.isSafeInteger(max) || max <= 0) throw new RangeError('max debe ser un entero positivo')
  if (max === 1) return 0
  if (max <= TWO_32) {
    const limit = Math.floor(TWO_32 / max) * max
    const buf = new Uint32Array(1)
    for (;;) {
      crypto.getRandomValues(buf)
      if (buf[0] < limit) return buf[0] % max
    }
  }
  const limit = Math.floor(TWO_53 / max) * max
  const buf = new Uint32Array(2)
  for (;;) {
    crypto.getRandomValues(buf)
    const value = (buf[0] & 0x1f_ffff) * TWO_32 + buf[1] // 53 bits
    if (value < limit) return value % max
  }
}

/** Entero al azar entre [min] y [max], ambos incluidos. */
export function randomBetween(min: number, max: number): number {
  if (max < min) [min, max] = [max, min]
  return min + randomInt(max - min + 1)
}

/** Número al azar en [0, 1). */
export function randomFloat(): number {
  return randomInt(TWO_32) / TWO_32
}

export function pick<T>(items: readonly T[]): T {
  if (items.length === 0) throw new RangeError('La lista está vacía')
  return items[randomInt(items.length)]
}

/** Copia mezclada (Fisher-Yates). */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * [count] números entre [min] y [max]. Sin repetir, falla si no alcanzan los números del rango.
 */
export function randomNumbers(min: number, max: number, count: number, unique: boolean): number[] {
  if (max < min) [min, max] = [max, min]
  const range = max - min + 1
  if (unique && count > range) throw new RangeError(`Solo hay ${range} números entre ${min} y ${max}`)
  if (!unique) return Array.from({ length: count }, () => randomBetween(min, max))
  // Rango chico: se mezcla el rango entero. Rango grande: se sacan hasta no repetir.
  if (range <= 10_000) return shuffle(Array.from({ length: range }, (_, i) => min + i)).slice(0, count)
  const seen = new Set<number>()
  while (seen.size < count) seen.add(randomBetween(min, max))
  return [...seen]
}
