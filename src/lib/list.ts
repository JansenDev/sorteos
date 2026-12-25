/** Un elemento por línea: se quitan los espacios de los bordes y las líneas vacías. */
export function parseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

/** Clave para comparar nombres sin importar mayúsculas ni espacios de más. */
export function nameKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('es')
}

/** Sin repetidos (se queda el primero de cada nombre). */
export function uniqueNames(items: readonly string[]): string[] {
  const seen = new Set<string>()
  return items.filter((item) => {
    const key = nameKey(item)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** Devuelve a la lista a quienes ya salieron, sin duplicar a quien se haya vuelto a escribir. */
export function restoreNames(current: readonly string[], out: readonly string[]): string[] {
  const present = new Set(current.map(nameKey))
  return [...current, ...out.filter((name) => !present.has(nameKey(name)))]
}

export function sortNames(items: readonly string[]): string[] {
  return items.slice().sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }))
}
