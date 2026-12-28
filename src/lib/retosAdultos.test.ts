import { describe, expect, it } from 'vitest'
import { helpFor } from '../data/ayudas'
import { ADULT_GAMES, ADULT_PACKS, isAdultItem } from '../data/retosAdultos'
import { nameKey } from './list'

describe('retos +18', () => {
  it('no repite opciones dentro de una lista y caben en la ruleta', () => {
    for (const p of ADULT_PACKS) {
      expect(new Set(p.items.map(nameKey)).size, p.name).toBe(p.items.length)
      for (const i of p.items) expect(i.length, i).toBeLessThanOrEqual(42)
    }
  })
  it('todos los juegos traen explicación', () => {
    for (const i of ADULT_PACKS[0].items) expect(ADULT_GAMES[i].length).toBeGreaterThan(60)
  })
  it('reconoce lo que es +18', () => {
    expect(isAdultItem('La botella')).toBe(true)
    expect(isAdultItem('Te salvas 🍀')).toBe(false)
  })
  it('solo ofrece piropos como ayuda', () => {
    const helps = ADULT_PACKS.flatMap((p) => p.items).map((i) => [i, helpFor(i)]).filter(([, h]) => h)
    expect(helps).toEqual([['Di un piropo muy subido de tono', 'piropos']])
  })
})
