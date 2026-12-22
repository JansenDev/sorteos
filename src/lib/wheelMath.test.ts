import { describe, expect, it } from 'vitest'
import { TAU, indexAtPointer, targetRotation } from './wheelMath'

describe('ruleta', () => {
  it('el puntero siempre cae en el elegido', () => {
    for (let n = 1; n <= 40; n++) {
      for (let k = 0; k < 25; k++) {
        const current = Math.random() * 50
        const index = Math.floor(Math.random() * n)
        const offset = 0.15 + Math.random() * 0.7
        const spins = 3 + Math.floor(Math.random() * 6)
        const target = targetRotation(current, index, n, offset, spins)
        expect(indexAtPointer(target, n)).toBe(index)
        expect(indexAtPointer(target % TAU, n)).toBe(index)
        expect(target).toBeGreaterThanOrEqual(current + spins * TAU)
        expect(target).toBeLessThan(current + (spins + 1) * TAU)
      }
    }
  })

  it('sin opciones no hay índice', () => {
    expect(indexAtPointer(1, 0)).toBe(-1)
  })
})
