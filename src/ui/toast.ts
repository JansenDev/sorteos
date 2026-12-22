import { h } from './dom'

let host: HTMLElement | null = null

export function toast(message: string, action?: { label: string; onClick: () => void }, ms = 2600): void {
  host ??= document.body.appendChild(h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }))
  const el = h(
    'div',
    { class: 'toast' },
    h('span', null, message),
    action &&
      h('button', { type: 'button', class: 'toast-action', onclick: () => (action.onClick(), dismiss()) }, action.label),
  )
  host.appendChild(el)
  const timer = setTimeout(dismiss, action ? ms + 2400 : ms)
  function dismiss() {
    clearTimeout(timer)
    el.classList.add('out')
    setTimeout(() => el.remove(), 250)
  }
}
