import { load, save } from './storage'

/** Textos que ya salieron, guardados entre partidas para mostrar primero los nuevos. */
export function seenStore(key: string): { set: Set<string>; save: () => void } {
  const stored = load<unknown>(key, [])
  const set = new Set<string>(Array.isArray(stored) ? stored : [])
  return { set, save: () => save(key, [...set]) }
}
