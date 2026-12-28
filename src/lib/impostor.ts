import { pick, shuffle } from './random'

export type Winner = 'grupo' | 'impostores'

/** Cuántos impostores puede haber para que el grupo siempre sea mayoría. */
export const maxImpostors = (players: number): number => Math.max(1, Math.min(3, Math.floor((players - 1) / 2)))

export class ImpostorGame {
  readonly players: string[]
  readonly impostors: ReadonlySet<string>
  /** Quién da la primera pista. */
  readonly starter: string
  readonly caught = new Set<string>()
  winner: Winner | null = null
  /** Atraparon a todos: falta ver si adivinan la palabra. */
  lastChance = false

  constructor(
    players: readonly string[],
    readonly word: string,
    readonly category: string,
    impostors: number,
  ) {
    if (players.length < 3) throw new RangeError('Hacen falta al menos 3 jugadores')
    this.players = players.slice()
    this.impostors = new Set(shuffle(players).slice(0, Math.min(impostors, maxImpostors(players.length))))
    this.starter = pick(this.players)
  }

  /** El grupo señala a alguien: true si era impostor. */
  accuse(player: string): boolean {
    if (!this.impostors.has(player)) {
      this.winner = 'impostores'
      return false
    }
    this.caught.add(player)
    this.lastChance = this.caught.size === this.impostors.size
    return true
  }

  guess(right: boolean): void {
    if (this.lastChance) this.winner = right ? 'impostores' : 'grupo'
  }

  /** Puntos de la ronda: 1 para cada uno del grupo o 2 para cada impostor. */
  points(): [string, number][] {
    if (!this.winner) return []
    return this.players
      .filter((p) => this.impostors.has(p) === (this.winner === 'impostores'))
      .map((p) => [p, this.winner === 'impostores' ? 2 : 1])
  }
}
