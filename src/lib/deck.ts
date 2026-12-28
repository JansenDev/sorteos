import { pick } from './random'

/** Mazo que no repite cartas hasta que hayan salido todas. */
export class Deck<T> {
  private last: T | undefined

  /** [seen] se puede compartir entre mazos para que tampoco repitan entre sí. */
  constructor(
    private readonly items: readonly T[],
    private readonly seen: Set<T> = new Set(),
  ) {
    if (!items.length) throw new RangeError('El mazo está vacío')
  }

  draw(): T {
    let pool = this.items.filter((item) => !this.seen.has(item))
    if (!pool.length) {
      this.items.forEach((item) => this.seen.delete(item))
      // Al volver a empezar, que no salga dos veces seguidas la misma.
      pool = this.items.filter((item) => item !== this.last)
      if (!pool.length) pool = this.items.slice()
    }
    const item = pick(pool)
    this.seen.add(item)
    this.last = item
    return item
  }
}
