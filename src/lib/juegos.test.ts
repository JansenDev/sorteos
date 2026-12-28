import { describe, expect, it } from 'vitest'
import { BOMB_TOPICS, DILEMMAS } from '../data/juegos'
import { CopasGame } from './copas'
import { ImpostorGame, maxImpostors } from './impostor'
import { secondsIn } from './seconds'
import { Deck } from './deck'
import { TiltDetector, screenTilt, uprightRotation, upVector } from './tilt'
import { PreviaGame, renderCard } from './previa'
import { CARDS, NEW_YEAR, WATER, customCard, type Card } from '../data/previa'
import { HELPS, helpFor } from '../data/ayudas'
import { CATEGORIES, isCompound, ofKind } from '../data/charadas'

describe('Deck', () => {
  it('no repite hasta que salgan todas, ni dos veces seguidas al volver a empezar', () => {
    for (let t = 0; t < 50; t++) {
      const deck = new Deck([1, 2, 3, 4])
      const out = Array.from({ length: 12 }, () => deck.draw())
      for (let i = 0; i < 12; i += 4) expect(new Set(out.slice(i, i + 4)).size).toBe(4)
      for (let i = 1; i < 12; i++) expect(out[i]).not.toBe(out[i - 1])
    }
  })

  it('con una sola carta también funciona', () => {
    const deck = new Deck(['x'])
    expect([deck.draw(), deck.draw()]).toEqual(['x', 'x'])
  })
})

describe('inclinación', () => {
  const tilt = (beta: number, gamma: number) => screenTilt(upVector(beta, gamma))

  it('en la frente es 0, sin importar hacia qué lado esté acostado', () => {
    expect(tilt(0, 90)).toBeCloseTo(0)
    expect(tilt(0, -90)).toBeCloseTo(0)
    expect(tilt(90, 0)).toBeCloseTo(0)
  })

  it('mirando al techo es positivo y al piso, negativo', () => {
    expect(tilt(0, 0)).toBeCloseTo(90)
    expect(tilt(180, 0)).toBeCloseTo(-90)
    expect(tilt(0, 45)).toBeCloseTo(45)
    expect(tilt(180, 45)).toBeCloseTo(-45)
  })

  it('endereza el texto según el lado que quede arriba', () => {
    expect(uprightRotation(upVector(0, -90))).toBe(90)
    expect(uprightRotation(upVector(0, 90))).toBe(-90)
    expect(uprightRotation(upVector(90, 0))).toBe(0)
    expect(uprightRotation(upVector(0, 0))).toBeNull()
  })

  it('un gesto por movimiento, y solo después de estar vertical', () => {
    const d = new TiltDetector()
    expect([-60, 0, -30, -45, -80, -30, -50, 10, 50, 60].map((t) => d.feed(t))).toEqual([
      null, null, null, 'acierto', null, null, null, null, 'paso', null,
    ])
  })
})

describe('contenido', () => {
  it('cada categoría trae palabras de sobra y sin repetir', () => {
    for (const c of CATEGORIES) {
      expect(c.words.length).toBeGreaterThanOrEqual(35)
      expect(new Set(c.words).size, c.name).toBe(c.words.length)
    }
  })

  it('simples, compuestas y mixtas: cada categoría alcanza en los tres modos', () => {
    expect(['Jirafa', 'Oso polar', 'Tom y Jerry', 'Ping-pong', ' Sol '].map(isCompound)).toEqual([false, true, true, true, false])
    for (const c of CATEGORIES) {
      const [one, many] = [ofKind(c.words, 'simples'), ofKind(c.words, 'compuestas')]
      expect(one.length, c.name).toBeGreaterThanOrEqual(18)
      expect(many.length, c.name).toBeGreaterThanOrEqual(18)
      expect(ofKind(c.words, 'mixtas')).toHaveLength(one.length + many.length)
    }
  })

  it('las cartas se completan bien en los dos modos', () => {
    expect(new Set(CARDS.map((c) => c.text)).size).toBe(CARDS.length)
    for (const card of [...CARDS, ...NEW_YEAR, WATER]) {
      for (const mode of ['tragos', 'puntos'] as const) {
        expect(renderCard(card, mode, { a: 'Ana', b: 'Luis', c: 'Eva' })).not.toMatch(/[{}]/)
      }
    }
  })

  it('sin alcohol no se menciona beber', () => {
    for (const card of [...CARDS, ...NEW_YEAR]) {
      expect(renderCard(card, 'puntos', { a: 'Ana', b: 'Luis', c: 'Eva' })).not.toMatch(/\btrago|\btom(a|as|an|en)\b|\bbeb(e|en|er)\b/i)
    }
  })

  it('un nombre con llaves no se reemplaza', () => {
    expect(renderCard({ ...WATER, text: '{a} y {b}' }, 'puntos', { a: '{b}', b: 'Luis' })).toBe('{b} y Luis')
  })
})

describe('ayudas', () => {
  it('toda carta que pide un trabalenguas, un chiste o un piropo lo trae', () => {
    const need = CARDS.filter((c) => /di un trabalenguas|cuenta un chiste|canta el coro|digan piropos/.test(c.text))
    expect(need.length).toBeGreaterThanOrEqual(4)
    need.forEach((c) => expect(c.help, c.text).toBeTruthy())
    for (const h of Object.values(HELPS)) expect(new Set(h.items).size).toBe(h.items.length)
  })

  it('reconoce los retos de la ruleta y los escritos a mano', () => {
    expect(helpFor('Di un trabalenguas 3 veces')).toBe('trabalenguas')
    expect(helpFor('Cuenta tu chiste más malo')).toBe('chistes')
    expect(helpFor('🔥 Manda un audio cantando')).toBe('canciones')
    expect(helpFor('Imita a un animal')).toBe('animales')
    expect(helpFor('¿Tu canción de la ducha?')).toBeNull()
    expect(helpFor('Haz 10 sentadillas')).toBeNull()
  })
})

describe('PreviaGame', () => {
  it('reparte los turnos parejo y termina en la carta que toca', () => {
    const g = new PreviaGame(['Ana', 'Luis', 'Eva'], 'puntos', 3, 40)
    const turns: string[] = []
    while (g.current) {
      if (g.current.player) turns.push(g.current.player)
      g.next()
    }
    expect(g.played).toBe(40)
    turns.forEach((p, i) => i >= 3 && expect(p).toBe(turns[i - 3]))
  })

  it('con dos jugadores no salen cartas de tres ni votaciones', () => {
    const g = new PreviaGame(['Ana', 'Luis'], 'puntos', 2, 80)
    while (g.current) {
      expect(g.current.card.min).toBe(2)
      expect(g.current.text).not.toMatch(/[{}]/)
      g.next()
    }
  })

  it('saltar no cuenta la carta, los puntos ni la regla', () => {
    const g = new PreviaGame(['Ana', 'Luis'], 'puntos', 1, 30)
    for (let i = 0; i < 60; i++) {
      g.toggle('Ana')
      g.skip()
    }
    expect(g.played).toBe(0)
    expect(g.rules).toHaveLength(0)
    expect(g.ranking().every((r) => r.points === 0)).toBe(true)
  })

  it('suma los puntos de quien quedó marcado, también en la última carta', () => {
    const g = new PreviaGame(['Ana', 'Luis'], 'puntos', 1, 2)
    g.toggle('Ana')
    g.next()
    g.toggle('Ana')
    g.toggle('Luis')
    g.toggle('Luis')
    g.next()
    expect(g.finished).toBe(true)
    expect(g.ranking()).toEqual([{ name: 'Ana', points: 2 }, { name: 'Luis', points: 0 }])
  })

  it('las reglas duran sus rondas y luego terminan', () => {
    const g = new PreviaGame(['Ana', 'Luis'], 'puntos', 1, 500)
    while (!g.current!.card.rounds) g.skip()
    const text = g.current!.text
    g.next()
    expect(g.rules[0]).toEqual({ text, n: 1, left: 4 })
    for (let i = 0; i < 4; i++) {
      while (g.current!.card.rounds) g.skip()
      g.next()
    }
    expect(g.rules).toHaveLength(0)
    expect(g.ended[0].text).toBe(text)
  })

  it('tres partidas largas seguidas no repiten ninguna carta, en ningún nivel', () => {
    for (const level of [1, 2, 3] as const) {
      const seen = new Set<Card>()
      const out: string[] = []
      for (let i = 0; i < 3; i++) {
        const g = new PreviaGame(['Ana', 'Luis', 'Eva'], 'puntos', level, 50, true, seen)
        while (g.current) {
          out.push(g.current.card.text)
          g.next()
        }
      }
      if (level === 1) expect(new Set(out).size).toBe(150)
      else expect(new Set(out).size).toBeGreaterThanOrEqual(140)
    }
  })

  it('sin reglas no sale ninguna carta de regla, en ningún nivel', () => {
    for (const level of [1, 2, 3] as const) {
      const g = new PreviaGame(['Ana', 'Luis', 'Eva'], 'puntos', level, 200, false)
      while (g.current) {
        expect(g.current.card.kind).not.toBe('regla')
        g.next()
      }
      expect(g.rules).toHaveLength(0)
    }
  })

  it('quien rompe una regla suma puntos aparte de la carta', () => {
    const g = new PreviaGame(['Ana', 'Luis'], 'puntos', 1, 5)
    g.add('Luis', 2)
    g.skip()
    expect(g.ranking()[0]).toEqual({ name: 'Luis', points: 2 })
  })

  it('pausa de agua cada 10 cartas, solo con tragos', () => {
    const g = new PreviaGame(['Ana', 'Luis'], 'tragos', 1, 25)
    const water: number[] = []
    while (g.current) {
      if (g.current.card.kind === 'agua') water.push(g.played)
      g.next()
    }
    expect(water).toEqual([10, 20])
  })
})

describe('cartas del grupo y de Año Nuevo', () => {
  it('cada carta propia sale una vez y con los nombres puestos', () => {
    const custom = ['JUGADOR imita a OTRO', 'Todos bailan', 'JUGADOR canta'].map(customCard)
    for (let t = 0; t < 30; t++) {
      const g = new PreviaGame(['Ana', 'Luis'], 'puntos', 1, 30, true, new Set(), { custom })
      const out: string[] = []
      while (g.current) {
        if (g.current.card.kind === 'propia') out.push(g.current.text)
        g.next()
      }
      expect(out).toHaveLength(3)
      expect(out.join()).not.toMatch(/JUGADOR|OTRO|[{}]/)
    }
    expect(custom[2].help).toBe('canciones')
  })

  it('el paquete de Año Nuevo se mezcla sin quedarse con todo', () => {
    const g = new PreviaGame(['Ana', 'Luis'], 'puntos', 1, 300, true, new Set(), { theme: NEW_YEAR })
    let n = 0
    while (g.current) {
      if (g.current.card.kind === 'fiesta') n++
      g.next()
    }
    expect(n / 300).toBeGreaterThan(0.25)
    expect(n / 300).toBeLessThan(0.55)
  })
})

describe('segundos de un reto', () => {
  it('los lee del texto', () => {
    expect(secondsIn('Baila 15 segundos sin música')).toBe(15)
    expect(secondsIn('No te rías por un minuto')).toBe(60)
    expect(secondsIn('Sin celular 10 minutos')).toBeNull()
    expect(secondsIn('Mírense a 10 centímetros')).toBeNull()
    expect(secondsIn('Aguanta 0 segundos')).toBeNull()
  })
})

describe('ImpostorGame', () => {
  const names = ['Ana', 'Luis', 'Eva', 'Leo', 'Sol']
  it('el grupo siempre es mayoría', () => {
    expect([3, 4, 5, 6, 7, 20].map(maxImpostors)).toEqual([1, 1, 2, 2, 3, 3])
    expect(new ImpostorGame(['Ana', 'Luis', 'Eva'], 'Pan', 'Comida', 3).impostors.size).toBe(1)
  })
  it('acusar a un inocente da la victoria a los impostores', () => {
    const g = new ImpostorGame(names, 'Pan', 'Comida', 2)
    expect(g.accuse(names.find((n) => !g.impostors.has(n))!)).toBe(false)
    expect(g.winner).toBe('impostores')
    expect(g.points()).toHaveLength(2)
    expect(g.points()[0][1]).toBe(2)
  })
  it('hay que atrapar a todos y luego ver si adivinan', () => {
    for (const right of [true, false]) {
      const g = new ImpostorGame(names, 'Pan', 'Comida', 2)
      const [x, y] = [...g.impostors]
      g.accuse(x)
      expect([g.lastChance, g.winner]).toEqual([false, null])
      g.accuse(y)
      expect([g.lastChance, g.winner]).toEqual([true, null])
      g.guess(right)
      expect(g.winner).toBe(right ? 'impostores' : 'grupo')
      expect(g.points()).toHaveLength(right ? 2 : 3)
    }
  })
})

describe('CopasGame', () => {
  it('termina en el cuarto rey, sin repetir cartas y por turnos', () => {
    for (let t = 0; t < 40; t++) {
      const g = new CopasGame(['Ana', 'Luis', 'Eva'], 'puntos')
      const seen = [g.current]
      while (!g.finished) {
        g.draw()
        seen.push(g.current)
        expect(g.active.has(g.current.card.rank)).toBe(false)
      }
      expect(new Set(seen.map((c) => c.card.rank + c.card.suit)).size).toBe(seen.length)
      expect(seen.filter((c) => c.card.rank === 'K')).toHaveLength(4)
      expect(seen.at(-1)!.text).toContain('Cuarto rey')
      seen.forEach((c, i) => {
        expect(c.player).toBe(['Ana', 'Luis', 'Eva'][i % 3])
        expect(c.text).not.toMatch(/[{}]|trago|\btom(a|as|an)\b/)
      })
      const last = g.current
      g.draw()
      expect(g.current).toBe(last)
    }
  })
})

describe('contenido de Bomba y ¿Qué prefieres?', () => {
  it('no se repite y está completo', () => {
    expect(new Set(BOMB_TOPICS).size).toBe(BOMB_TOPICS.length)
    expect(new Set(DILEMMAS.map((d) => d.a + d.b)).size).toBe(DILEMMAS.length)
    DILEMMAS.forEach((d) => expect(d.a && d.b, d.a).toBeTruthy())
  })
})
