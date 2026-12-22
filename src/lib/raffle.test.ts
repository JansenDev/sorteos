import { describe, expect, it } from 'vitest'
import { drawWinners } from './raffle'
import { summarizeDice } from './dice'
import { inkFor, segmentColor } from './colors'

describe('drawWinners', () => {
  it('nadie gana dos veces aunque tenga varios boletos', () => {
    const entries = ['Ana', 'ana', 'Ana', 'Luis', 'María', 'Carlos']
    for (let i = 0; i < 200; i++) {
      const winners = drawWinners(entries, 4)
      expect(winners).toHaveLength(4)
      expect(new Set(winners.map((w) => w.toLowerCase())).size).toBe(4)
    }
  })

  it('más boletos, más oportunidades', () => {
    const entries = ['Ana', 'Ana', 'Ana', 'Luis']
    let ana = 0
    for (let i = 0; i < 4000; i++) if (drawWinners(entries, 1)[0] === 'Ana') ana++
    expect(ana / 4000).toBeGreaterThan(0.7)
    expect(ana / 4000).toBeLessThan(0.8)
  })

  it('no inventa ganadores si no alcanzan', () => {
    expect(drawWinners(['Ana', 'Luis'], 5)).toHaveLength(2)
  })
})

describe('summarizeDice', () => {
  it('suma y avisa de las tiradas especiales', () => {
    expect(summarizeDice([3, 4], 6)).toEqual({ total: 7 })
    expect(summarizeDice([5, 5], 6).label).toBe('¡Dobles!')
    expect(summarizeDice([1, 1], 6).label).toContain('serpiente')
    expect(summarizeDice([2, 2, 2], 6).label).toBe('¡Trío!')
    expect(summarizeDice([20], 20).label).toContain('Crítico')
    expect(summarizeDice([1], 20).label).toContain('Pifia')
  })
})

describe('colores de la ruleta', () => {
  it('dos vecinos nunca tienen el mismo color, tampoco el último con el primero', () => {
    for (let n = 2; n <= 50; n++) {
      for (let i = 0; i < n; i++) expect(segmentColor(i, n)).not.toBe(segmentColor((i + 1) % n, n))
    }
  })

  it('el texto se lee sobre cada color', () => {
    expect(inkFor('#ffc233')).toBe('#1c1838')
    expect(inkFor('#4361ee')).toBe('#ffffff')
  })
})
