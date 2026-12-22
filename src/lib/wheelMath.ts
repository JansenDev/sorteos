/** Cuentas de la ruleta: el puntero está arriba y la rueda gira en el sentido del reloj. */

export const TAU = Math.PI * 2
/** Ángulo del puntero (arriba), en el sistema del canvas (y hacia abajo). */
export const POINTER_ANGLE = -Math.PI / 2

function mod(a: number, n: number): number {
  return ((a % n) + n) % n
}

/** Qué segmento queda bajo el puntero con la rueda girada [rotation] radianes. */
export function indexAtPointer(rotation: number, count: number): number {
  if (count <= 0) return -1
  const segment = TAU / count
  return Math.floor(mod(POINTER_ANGLE - rotation, TAU) / segment) % count
}

/**
 * Giro final para que el puntero caiga en el segmento [index], en el punto [offset] (0..1) del
 * segmento, después de [spins] vueltas completas desde [current].
 */
export function targetRotation(current: number, index: number, count: number, offset: number, spins: number): number {
  const segment = TAU / count
  const desired = mod(POINTER_ANGLE - (index + offset) * segment, TAU)
  return current + spins * TAU + mod(desired - current, TAU)
}
