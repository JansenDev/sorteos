/** Colores de la ruleta, alternando cálidos y fríos para que dos vecinos nunca se parezcan. */
export const PALETTE = ['#ff4d6d', '#4361ee', '#ffc233', '#7b2cbf', '#06d6a0', '#ff8c42', '#4cc9f0', '#f72585'] as const

export function segmentColor(index: number, count: number): string {
  let i = index % PALETTE.length
  // Si el último quedaría del mismo color que el primero (son vecinos), se usa otro.
  if (count > 1 && index === count - 1 && i === 0) i = 2
  return PALETTE[i]
}

export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Texto oscuro sobre colores claros y blanco sobre los oscuros. */
export function inkFor(hex: string): string {
  return luminance(hex) > 0.38 ? '#1c1838' : '#ffffff'
}
