import { h } from './dom'
import { HELPS, type HelpId } from '../data/ayudas'
import { drawHelp } from '../lib/ayudas'

/** Recuadro con el material del reto y un botón para pedir otro. */
export function helpBox(id: HelpId, initial = drawHelp(id), onChange?: (text: string) => void): HTMLElement {
  const help = HELPS[id]
  const text = h('p', { class: 'help-text', hidden: !!help.cover }, initial)
  const toggle = h(
    'button',
    {
      type: 'button',
      class: 'help-btn',
      onclick: () => {
        text.hidden = !text.hidden
        toggle.textContent = text.hidden ? help.cover! : '🙈 Ocultar'
      },
    },
    help.cover,
  )
  const another = h(
    'button',
    {
      type: 'button',
      class: 'help-btn',
      onclick: () => {
        const next = drawHelp(id)
        text.textContent = next
        onChange?.(next)
      },
    },
    '🔄 Otro',
  )
  return h('div', { class: 'help-box' }, h('p', { class: 'help-title' }, help.title), text, h('div', { class: 'help-actions' }, help.cover && toggle, help.items.length > 1 && another))
}
