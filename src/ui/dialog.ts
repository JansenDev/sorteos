import { h } from './dom'

export interface ResultAction {
  label: string
  primary?: boolean
  onClick?: () => void
}

let dialog: HTMLDialogElement | null = null
let afterClose: (() => void) | null = null

export const isDialogOpen = (): boolean => !!dialog?.open

function ensureDialog(): HTMLDialogElement {
  if (dialog) return dialog
  const d = h('dialog', { class: 'result-dialog', 'aria-labelledby': 'resultado-titulo' })
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close()
  })
  d.addEventListener('close', () => {
    const run = afterClose
    afterClose = null
    if (run) setTimeout(run, 0)
  })
  document.body.appendChild(d)
  return (dialog = d)
}

/**
 * Ventana con el resultado. Al cerrarla corre primero [onClose] y después la acción elegida.
 */
export function showResult(o: {
  emoji?: string
  kicker: string
  title: string
  detail?: string
  /** Contenido extra entre el título y el detalle. */
  extra?: HTMLElement | null
  actions?: ResultAction[]
  onClose?: () => void
}): void {
  const d = ensureDialog()
  let chosen: (() => void) | undefined
  const actions = o.actions ?? [{ label: 'Listo', primary: true }]
  const buttons = actions.map((a) =>
    h(
      'button',
      {
        type: 'button',
        class: a.primary ? 'btn btn-primary' : 'btn',
        onclick: () => {
          chosen = a.onClick
          d.close()
        },
      },
      a.label,
    ),
  )
  d.replaceChildren(
    h(
      'div',
      { class: 'result-body' },
      o.emoji && h('div', { class: 'result-emoji', 'aria-hidden': 'true' }, o.emoji),
      h('p', { class: 'result-kicker' }, o.kicker),
      h('h2', { id: 'resultado-titulo', class: o.title.length > 22 ? 'result-title long' : 'result-title' }, o.title),
      o.extra,
      o.detail && h('p', { class: 'result-detail' }, o.detail),
      h('div', { class: 'result-actions' }, buttons),
    ),
  )
  afterClose = () => {
    o.onClose?.()
    chosen?.()
  }
  if (!d.open) d.showModal()
  ;(buttons.find((_, i) => actions[i].primary) ?? buttons[0])?.focus()
}
