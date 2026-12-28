import { COPAS, KINGS } from '../data/juegos'
import { fillText, type Mode } from './previa'
import { shuffle } from './random'

export interface PlayingCard {
  rank: string
  suit: '♠' | '♥' | '♦' | '♣'
}
export interface CopasTurn {
  card: PlayingCard
  player: string
  name: string
  text: string
}

export class CopasGame {
  private readonly deck: PlayingCard[]
  private turn = 0
  kings = 0
  current!: CopasTurn
  /** Cartas que siguen valiendo, por número. */
  readonly active = new Map<string, CopasTurn>()

  constructor(
    readonly players: readonly string[],
    readonly mode: Mode,
  ) {
    if (players.length < 2) throw new RangeError('Hacen falta al menos 2 jugadores')
    const ranks = [...COPAS.map((r) => r.rank), 'K']
    this.deck = shuffle(ranks.flatMap((rank) => (['♠', '♥', '♦', '♣'] as const).map((suit) => ({ rank, suit }))))
    this.draw()
  }

  get left(): number {
    return this.deck.length
  }

  get finished(): boolean {
    return this.kings === 4
  }

  /** Saca otra carta. No hace nada después del cuarto rey. */
  draw(): void {
    if (this.finished) return
    if (this.current && COPAS.find((r) => r.rank === this.current.card.rank)?.stays) this.active.set(this.current.card.rank, this.current)
    const card = this.deck.pop()!
    const player = this.players[this.turn++ % this.players.length]
    const rule = COPAS.find((r) => r.rank === card.rank)
    // La carta nueva reemplaza a la anterior del mismo número.
    this.active.delete(card.rank)
    const text = rule ? rule.text : KINGS[this.kings++]
    this.current = { card, player, name: rule?.name ?? `Rey ${this.kings} de 4`, text: fillText(text, this.mode, 1, { a: player }) }
  }
}
