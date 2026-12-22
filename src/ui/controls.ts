import { h, type Child } from './dom'

export interface Segmented<T> {
  el: HTMLElement
  set(value: T): void
}

/** Botones de una sola elección (como pestañas). */
export function segmented<T extends string | number>(
  label: string,
  options: readonly { value: T; label: string }[],
  value: T,
  onChange: (value: T) => void,
): Segmented<T> {
  const buttons = options.map((o) =>
    h('button', { type: 'button', role: 'radio', class: 'seg', onclick: () => (set(o.value), onChange(o.value)) }, o.label),
  )
  const el = h('div', { class: 'segmented', role: 'radiogroup', 'aria-label': label }, buttons)
  function set(v: T) {
    options.forEach((o, i) => buttons[i].setAttribute('aria-checked', String(o.value === v)))
  }
  set(value)
  return { el, set }
}

export interface Stepper {
  el: HTMLElement
  get(): number
  set(value: number): void
  setLabel(text: string): void
}

/** Número con botones − y +. */
export function stepper(
  label: string,
  o: { min: number; max: number; value: number; onChange: (value: number) => void },
): Stepper {
  let current = o.value
  const input = h('input', {
    type: 'number',
    inputmode: 'numeric',
    class: 'stepper-input',
    min: o.min,
    max: o.max,
    'aria-label': label,
    onchange: () => commit(Number(input.value)),
  })
  const minus = h('button', { type: 'button', class: 'stepper-btn', 'aria-label': 'Menos', onclick: () => commit(current - 1) }, '−')
  const plus = h('button', { type: 'button', class: 'stepper-btn', 'aria-label': 'Más', onclick: () => commit(current + 1) }, '+')
  const title = h('span', { class: 'group-label' }, label)
  function commit(v: number) {
    const next = Math.min(o.max, Math.max(o.min, Math.round(Number.isFinite(v) ? v : current)))
    input.value = String(next)
    minus.disabled = next <= o.min
    plus.disabled = next >= o.max
    if (next !== current) {
      current = next
      o.onChange(next)
    }
  }
  commit(current)
  return {
    el: h('div', { class: 'group' }, title, h('div', { class: 'stepper' }, minus, input, plus)),
    get: () => current,
    set: commit,
    setLabel: (text) => {
      title.textContent = text
      input.setAttribute('aria-label', text)
    },
  }
}

/** Interruptor de sí/no con texto y una ayuda opcional. */
export function toggle(label: string, checked: boolean, onChange: (value: boolean) => void, hint?: string): HTMLElement {
  const input = h('input', { type: 'checkbox', role: 'switch', checked, onchange: () => onChange(input.checked) })
  return h(
    'label',
    { class: 'switch' },
    input,
    h('span', { class: 'switch-track', 'aria-hidden': 'true' }),
    h('span', { class: 'switch-text' }, label, hint && h('small', null, hint)),
  )
}

/** Grupo con título para controles que no son un campo de texto. */
export function group(label: string, ...children: Child[]): HTMLElement {
  return h('div', { class: 'group' }, h('span', { class: 'group-label' }, label), ...children)
}

/** Campo de texto con su etiqueta. */
export function labeled(label: string, input: HTMLElement, hint?: string): HTMLElement {
  return h('label', { class: 'field' }, h('span', { class: 'field-label' }, label), input, hint && h('span', { class: 'hint' }, hint))
}

export function chip(label: string, onClick: () => void, title?: string): HTMLButtonElement {
  return h('button', { type: 'button', class: 'chip', onclick: onClick, title }, label)
}
