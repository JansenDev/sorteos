export interface DiceSummary {
  total: number
  label?: string
}

/** Suma de la tirada y, si toca, un mensaje especial (dobles, crítico…). */
export function summarizeDice(values: readonly number[], sides: number): DiceSummary {
  const total = values.reduce((sum, v) => sum + v, 0)
  if (values.length === 0) return { total }
  if (values.length === 1) {
    if (sides === 20 && values[0] === 20) return { total, label: '¡Crítico! 🔥' }
    if (sides === 20 && values[0] === 1) return { total, label: 'Pifia 💀' }
    return { total }
  }
  if (values.every((v) => v === values[0])) {
    if (values.length === 2) return { total, label: sides === 6 && values[0] === 1 ? '¡Ojos de serpiente! 🐍' : '¡Dobles!' }
    return { total, label: values.length === 3 ? '¡Trío!' : '¡Todos iguales!' }
  }
  return { total }
}
