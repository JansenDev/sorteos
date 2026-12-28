import { CARDS, WATER, type Card, type Level } from '../data/previa'
import { drawHelp } from './ayudas'
import { Deck } from './deck'
import { randomInt, shuffle } from './random'

export type Mode = 'tragos' | 'puntos'

export interface Dealt {
  card: Card
  text: string
  /** A quién le toca, si la carta es para alguien. */
  player: string | null
  /** Lo que la app propone: un trabalenguas, un chiste… */
  help: string | null
}

export interface Rule {
  text: string
  /** Tragos o puntos para quien la rompa. */
  n: number
  /** Cartas que le quedan. */
  left: number
}

/** Cambia las marcas de la carta por nombres y cantidades, según se juegue con tragos o con puntos. */
export function renderCard(card: Card, mode: Mode, names: { a?: string; b?: string; c?: string }): string {
  const drinks = mode === 'tragos'
  const amount = `${card.n} ${drinks ? 'trago' : 'punto'}${card.n === 1 ? '' : 's'}`
  const verbs: Record<string, string> = drinks
    ? { toma: 'toma', tomas: 'tomas', toman: 'toman', reparte: 'reparte' }
    : { toma: 'suma', tomas: 'sumas', toman: 'suman', reparte: 'reparte' }
  // En una sola pasada: un nombre escrito como «{b}» no se vuelve a reemplazar.
  return card.text.replace(/\{(\w+)\}/g, (all, key: string) => {
    if (key in verbs) return `${verbs[key]} ${amount}`
    return names[key as 'a' | 'b' | 'c'] ?? all
  })
}

const WATER_EVERY = 10

export class PreviaGame {
  readonly players: string[]
  /** Cartas ya jugadas (sin contar las saltadas). */
  played = 0
  current: Dealt | null = null
  rules: Rule[] = []
  /** Reglas que acaban de terminar con la última carta. */
  ended: Rule[] = []
  private turn = 0
  private marked = new Set<string>()
  private readonly score: Map<string, number>
  private readonly own: Deck<Card>
  private readonly milder: Deck<Card> | null

  constructor(
    players: readonly string[],
    readonly mode: Mode,
    level: Level,
    readonly total: number,
    /** Con cartas de «Regla nueva», que siguen valiendo durante varias cartas. */
    withRules = true,
    /** Cartas que ya salieron en otras partidas: se evitan hasta que no queden nuevas. */
    seen: Set<Card> = new Set(),
  ) {
    if (players.length < 2) throw new RangeError('Hacen falta al menos 2 jugadores')
    this.players = shuffle(players)
    this.score = new Map(this.players.map((p) => [p, 0]))
    const usable = CARDS.filter((c) => c.min <= players.length && (withRules || c.kind !== 'regla'))
    this.own = new Deck(usable.filter((c) => c.level === level), seen)
    this.milder = level > 1 ? new Deck(usable.filter((c) => c.level < level), seen) : null
    this.deal(false)
  }

  get finished(): boolean {
    return this.current === null
  }

  /** Da por jugada la carta actual y saca la siguiente. */
  next(): void {
    const done = this.current
    if (!done) return
    this.marked.forEach((p) => this.score.set(p, this.score.get(p)! + done.card.n))
    this.played++
    this.rules.forEach((r) => r.left--)
    this.ended = this.rules.filter((r) => r.left <= 0)
    this.rules = this.rules.filter((r) => r.left > 0)
    if (done.card.rounds) this.rules.push({ text: done.text, n: done.card.n, left: this.ruleLength(done.card.rounds) })
    if (done.player) this.turn++
    if (this.played >= this.total) {
      this.marked.clear()
      this.current = null
    } else this.deal(true)
  }

  /** Cambia la carta por otra, sin castigo: le sigue tocando a la misma persona. */
  skip(): void {
    if (this.current) this.deal(false)
  }

  /** Marca o desmarca a quien le tocaron los puntos de la carta actual. */
  toggle(player: string): boolean {
    if (this.marked.delete(player)) return false
    this.marked.add(player)
    return true
  }

  /** Suma puntos al momento (por ejemplo, a quien rompió una regla). */
  add(player: string, points: number): void {
    this.score.set(player, this.score.get(player)! + points)
  }

  /** Cuántas cartas dura una regla de [rounds] rondas. */
  ruleLength(rounds: number): number {
    return rounds * this.players.length
  }

  ranking(): { name: string; points: number }[] {
    return [...this.score].map(([name, points]) => ({ name, points })).sort((x, y) => y.points - x.points)
  }

  private deal(allowWater: boolean): void {
    this.marked.clear()
    const water = allowWater && this.mode === 'tragos' && this.played % WATER_EVERY === 0
    // 6 de cada 10 cartas son del nivel elegido; el resto, de los más suaves.
    const card = water ? WATER : this.milder && randomInt(10) >= 6 ? this.milder.draw() : this.own.draw()
    const a = this.players[this.turn % this.players.length]
    const [b, c] = shuffle(this.players.filter((p) => p !== a))
    this.current = {
      card,
      text: renderCard(card, this.mode, { a, b, c }),
      player: card.text.includes('{a}') ? a : null,
      help: card.help ? drawHelp(card.help) : null,
    }
  }
}
