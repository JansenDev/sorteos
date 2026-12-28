import { h } from './dom'

/** Pasos de un juego, con su ícono. */
export const howTo = (...steps: [emoji: string, text: string][]): HTMLElement =>
  h('ul', { class: 'how-to' }, steps.map(([emoji, text]) => h('li', null, h('span', { 'aria-hidden': 'true' }, emoji), text)))
