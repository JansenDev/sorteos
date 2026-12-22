import { h } from './dom'
import { load, save } from '../lib/storage'

interface Entry {
  at: number
  text: string
}

const MAX = 50

/** Últimos resultados de una herramienta, guardados en este dispositivo. */
export class History {
  readonly el: HTMLDetailsElement
  private entries: Entry[]
  private readonly list = h('ol')
  private readonly count = h('span', { class: 'history-count' })
  private readonly clearBtn: HTMLButtonElement

  constructor(private readonly key: string) {
    this.entries = load<Entry[]>(`historial.${key}`, [])
    this.clearBtn = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: () => this.clear() }, 'Borrar historial')
    this.el = h(
      'details',
      { class: 'card history' },
      h('summary', null, h('span', null, '🕘 Historial ', this.count)),
      this.list,
      this.clearBtn,
    )
    this.render()
  }

  add(text: string): void {
    this.entries.unshift({ at: Date.now(), text })
    this.entries = this.entries.slice(0, MAX)
    save(`historial.${this.key}`, this.entries)
    this.render()
  }

  private clear(): void {
    this.entries = []
    save(`historial.${this.key}`, this.entries)
    this.render()
  }

  private render(): void {
    this.count.textContent = this.entries.length ? `(${this.entries.length})` : ''
    this.clearBtn.hidden = this.entries.length === 0
    this.list.replaceChildren(
      ...(this.entries.length
        ? this.entries.map((e) => h('li', null, h('time', { datetime: new Date(e.at).toISOString() }, when(e.at)), h('span', null, e.text)))
        : [h('li', { class: 'empty' }, 'Aún no hay resultados.')]),
    )
  }
}

function when(at: number): string {
  const date = new Date(at)
  const time = date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
  return date.toDateString() === new Date().toDateString()
    ? time
    : `${date.toLocaleDateString('es', { day: 'numeric', month: 'short' })} ${time}`
}
