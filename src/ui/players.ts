import { h } from './dom'
import { load, save } from '../lib/storage'
import { parseLines, uniqueNames } from '../lib/list'

export interface PlayersCard {
  el: HTMLElement
  names(): string[]
  focus(): void
}

/** Lista de jugadores: es la misma en todos los juegos. */
export function playersCard(title: string, hint: string, onChange?: () => void): PlayersCard {
  const box = h('textarea', {
    class: 'list-input small',
    rows: 4,
    placeholder: 'Ana\nLuis\nMaría',
    spellcheck: 'false',
    autocomplete: 'off',
    'aria-label': 'Jugadores',
  })
  // Antes la lista era solo de Retos: se conserva lo que ya estaba escrito.
  box.value = load<string | null>('jugadores', null) ?? load('retos.jugadores', '')
  box.addEventListener('input', () => {
    save('jugadores', box.value)
    onChange?.()
  })
  return {
    el: h('section', { class: 'card' }, h('h2', null, title), h('p', { class: 'hint' }, hint), box),
    names: () => uniqueNames(parseLines(box.value)),
    focus: () => box.focus(),
  }
}
