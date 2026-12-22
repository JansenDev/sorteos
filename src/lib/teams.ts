import { shuffle } from './random'

/** Reparte al azar en [teamCount] equipos parejos (se diferencian a lo más en una persona). */
export function makeTeams<T>(items: readonly T[], teamCount: number): T[][] {
  const count = Math.max(1, Math.min(Math.floor(teamCount), items.length || 1))
  const teams: T[][] = Array.from({ length: count }, () => [])
  shuffle(items).forEach((item, i) => teams[i % count].push(item))
  // Los equipos más grandes primero no tienen ventaja: se mezcla también su orden.
  return shuffle(teams)
}

/** Cuántos equipos salen si cada uno tiene [size] personas (el último puede quedar más chico). */
export function teamCountForSize(total: number, size: number): number {
  if (total <= 0) return 0
  return Math.max(1, Math.ceil(total / Math.max(1, Math.floor(size))))
}
