import { describe, expect, it } from 'vitest'
import { pick, randomBetween, randomInt, randomNumbers, shuffle } from './random'

describe('randomInt', () => {
  it('siempre queda dentro del rango y sale cada valor', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i++) {
      const v = randomInt(7)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(7)
      seen.add(v)
    }
    expect(seen.size).toBe(7)
  })

  it('reparte parejo (sin preferir ningún valor)', () => {
    const counts = new Array(6).fill(0)
    for (let i = 0; i < 60_000; i++) counts[randomInt(6)]++
    for (const c of counts) expect(Math.abs(c - 10_000)).toBeLessThan(600)
  })

  it('funciona con rangos enormes', () => {
    for (let i = 0; i < 200; i++) {
      const v = randomInt(2 ** 40 + 3)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(2 ** 40 + 3)
    }
  })

  it('rechaza valores que no sirven', () => {
    expect(randomInt(1)).toBe(0)
    expect(() => randomInt(0)).toThrow()
    expect(() => randomInt(-3)).toThrow()
    expect(() => randomInt(2.5)).toThrow()
  })
})

describe('randomBetween', () => {
  it('incluye los dos extremos y acepta el rango al revés', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 1000; i++) seen.add(randomBetween(3, 1))
    expect([...seen].sort()).toEqual([1, 2, 3])
  })
})

describe('shuffle y pick', () => {
  it('mezcla sin perder ni repetir elementos y sin tocar la original', () => {
    const items = ['a', 'b', 'c', 'd', 'e']
    const mixed = shuffle(items)
    expect(mixed.slice().sort()).toEqual(items)
    expect(items).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('pick falla con una lista vacía', () => {
    expect(() => pick([])).toThrow()
    expect(pick(['solo'])).toBe('solo')
  })
})

describe('randomNumbers', () => {
  it('sin repetir da números distintos dentro del rango', () => {
    const nums = randomNumbers(1, 50, 6, true)
    expect(new Set(nums).size).toBe(6)
    nums.forEach((n) => expect(n >= 1 && n <= 50).toBe(true))
  })

  it('puede sacar todo el rango sin repetir', () => {
    expect(randomNumbers(1, 10, 10, true).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it('con rangos grandes tampoco repite', () => {
    const nums = randomNumbers(1, 1_000_000_000, 100, true)
    expect(new Set(nums).size).toBe(100)
  })

  it('avisa si no alcanzan los números', () => {
    expect(() => randomNumbers(1, 5, 6, true)).toThrow()
    expect(randomNumbers(1, 2, 6, false)).toHaveLength(6)
  })
})
