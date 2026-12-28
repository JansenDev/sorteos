import { h } from './dom'
import { toast } from './toast'

/** Nombres con su puntaje: tocar uno le suma, con opción de deshacer. */
export function tally(names: readonly string[], score: Map<string, number>, points = 1, onAdd?: (name: string) => void): HTMLElement {
  const el = h('div', { class: 'chips tally' })
  const paint = () =>
    el.replaceChildren(
      ...names.map((name) =>
        h(
          'button',
          {
            type: 'button',
            class: 'mark',
            onclick: () => {
              add(name, points)
              toast(`${name} suma ${points}`, { label: 'Deshacer', onClick: () => add(name, -points) })
              onAdd?.(name)
            },
          },
          name,
          h('b', null, String(score.get(name) ?? 0)),
        ),
      ),
    )
  function add(name: string, n: number) {
    score.set(name, (score.get(name) ?? 0) + n)
    paint()
  }
  paint()
  return el
}

/** Tabla ordenada de mayor a menor. */
export function scoreboard(names: readonly string[], score: Map<string, number>): HTMLElement {
  return h(
    'ol',
    { class: 'scoreboard' },
    names
      .map((name) => ({ name, n: score.get(name) ?? 0 }))
      .sort((a, b) => b.n - a.n)
      .map(({ name, n }) => h('li', null, h('span', null, name), h('strong', null, String(n)))),
  )
}
