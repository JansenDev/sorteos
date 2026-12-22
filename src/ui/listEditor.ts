import { h } from './dom'
import { toast } from './toast'
import { copyText } from './clipboard'
import { coarsePointer } from './motion'
import { load, save } from '../lib/storage'
import { parseLines, sortNames, uniqueNames } from '../lib/list'
import { shuffle } from '../lib/random'
import { decodeList, shareUrl } from '../lib/share'

export interface ListEditorOptions {
  route: string
  storageKey: string
  label: string
  placeholder: string
  defaults: readonly string[]
  /** Singular y plural de lo que se cuenta. */
  noun: [string, string]
  params?: URLSearchParams
  onChange?: (items: string[]) => void
}

export interface ListEditor {
  el: HTMLElement
  items(): string[]
  setItems(items: readonly string[]): void
  removeOne(item: string): void
  setLocked(locked: boolean): void
  focus(): void
}

let uid = 0

/** Un solo cuadro de texto: un elemento por línea. */
export function listEditor(o: ListEditorOptions): ListEditor {
  const id = `lista-${++uid}`
  const fromLink = decodeList(o.params?.get('l') ?? null)
  const textarea = h('textarea', {
    id,
    class: 'list-input',
    rows: 8,
    placeholder: o.placeholder,
    spellcheck: 'false',
    autocomplete: 'off',
  })
  textarea.value = fromLink ? fromLink.join('\n') : load<string | null>(o.storageKey, null) ?? o.defaults.join('\n')
  const count = h('span', { class: 'list-count', 'aria-live': 'polite' })
  let saveTimer = 0

  const items = () => parseLines(textarea.value)
  const update = () => {
    const list = items()
    count.textContent = `${list.length} ${list.length === 1 ? o.noun[0] : o.noun[1]}`
    o.onChange?.(list)
    clearTimeout(saveTimer)
    saveTimer = window.setTimeout(() => save(o.storageKey, textarea.value), 250)
  }
  const setItems = (list: readonly string[]) => {
    textarea.value = list.join('\n')
    update()
  }
  textarea.addEventListener('input', update)

  const tool = (emoji: string, label: string, run: () => void) =>
    h('button', { type: 'button', class: 'btn btn-sm', onclick: () => !textarea.readOnly && run() }, h('span', { 'aria-hidden': 'true' }, emoji), label)

  const el = h(
    'section',
    { class: 'card list-card' },
    h('div', { class: 'list-head' }, h('label', { for: id }, o.label), count),
    h('p', { class: 'hint' }, 'Uno por línea: pulsa Enter para pasar al siguiente.'),
    textarea,
    h(
      'div',
      { class: 'list-tools' },
      tool('🔀', 'Mezclar', () => setItems(shuffle(items()))),
      tool('🔤', 'A-Z', () => setItems(sortNames(items()))),
      tool('🧹', 'Sin repetidos', () => {
        const before = items()
        const after = uniqueNames(before)
        setItems(after)
        const removed = before.length - after.length
        toast(removed ? `Se quitaron ${removed} repetido${removed === 1 ? '' : 's'}` : 'No había repetidos')
      }),
      tool('🔗', 'Compartir', () => void share()),
      tool('🗑️', 'Vaciar', () => {
        const previous = textarea.value
        if (!previous.trim()) return
        setItems([])
        toast('Lista vaciada', { label: 'Deshacer', onClick: () => ((textarea.value = previous), update()) })
      }),
    ),
  )

  async function share() {
    const list = items()
    if (!list.length) return toast('La lista está vacía')
    const url = shareUrl(o.route, list)
    if (navigator.share && coarsePointer()) {
      try {
        await navigator.share({ title: 'Sorteos', url })
        return
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return
      }
    }
    toast((await copyText(url)) ? 'Enlace copiado: quien lo abra verá esta misma lista' : 'No se pudo copiar el enlace')
  }

  if (fromLink) {
    history.replaceState(null, '', `#/${o.route}`)
    save(o.storageKey, textarea.value)
    setTimeout(() => toast(`Se cargó la lista del enlace (${fromLink.length})`), 300)
  }
  update()

  return {
    el,
    items,
    setItems,
    removeOne(item) {
      const lines = textarea.value.split(/\r?\n/)
      const index = lines.findIndex((line) => line.trim() === item)
      if (index < 0) return
      lines.splice(index, 1)
      textarea.value = lines.join('\n')
      update()
    },
    setLocked(locked) {
      textarea.readOnly = locked
    },
    focus: () => textarea.focus(),
  }
}
