import { h } from '../ui/dom'
import { History } from '../ui/history'
import { chip, labeled, toggle } from '../ui/controls'
import { copyText } from '../ui/clipboard'
import { toast } from '../ui/toast'
import { pop } from '../ui/sound'
import { reducedMotion } from '../ui/motion'
import { load, save } from '../lib/storage'
import { randomNumbers } from '../lib/random'
import { PALETTE } from '../lib/colors'
import type { Tool } from './types'

const LIMIT = 1_000_000_000_000
const MAX_COUNT = 200

interface Settings {
  min: number
  max: number
  count: number
  unique: boolean
  sorted: boolean
}

const PRESETS: { label: string; s: Partial<Settings> }[] = [
  { label: '1 a 10', s: { min: 1, max: 10, count: 1 } },
  { label: '1 a 100', s: { min: 1, max: 100, count: 1 } },
  { label: '6 de 1 a 50', s: { min: 1, max: 50, count: 6, unique: true, sorted: true } },
  { label: '1 a 1000', s: { min: 1, max: 1000, count: 1 } },
]

export const numero: Tool = {
  id: 'numero',
  name: 'Número',
  emoji: '🔢',
  title: 'Número al azar',
  description: 'Saca uno o varios números entre un mínimo y un máximo, con o sin repetir.',
  mount(root) {
    const s = load<Settings>('numero', { min: 1, max: 100, count: 1, unique: true, sorted: false })
    const persist = () => save('numero', s)
    const history = new History('numero')
    let timers: number[] = []
    let last: number[] = []
    let running = false

    const balls = h('div', { class: 'balls', 'aria-live': 'polite' }, h('div', { class: 'ball big' }, '?'))
    const button = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => generate() }, '🔢 Sacar número')
    const copyBtn = h(
      'button',
      {
        type: 'button',
        class: 'btn btn-sm',
        hidden: true,
        onclick: async () => toast((await copyText(last.join(', '))) ? 'Números copiados' : 'No se pudo copiar'),
      },
      '📋 Copiar',
    )
    const error = h('p', { class: 'error', role: 'alert' })
    const stage = h('section', { class: 'card stage' }, balls, button, copyBtn)

    const num = (key: 'min' | 'max' | 'count', min?: number) =>
      h('input', {
        type: 'number',
        class: 'text-input',
        inputmode: 'numeric',
        step: 1,
        min,
        value: String(s[key]),
        oninput: (e: Event) => {
          const v = Number((e.target as HTMLInputElement).value)
          if (Number.isFinite(v)) {
            s[key] = Math.trunc(v)
            persist()
            label()
          }
        },
      })
    const inputs = { min: num('min'), max: num('max'), count: num('count', 1) }
    const presetChips = PRESETS.map((p) =>
      chip(p.label, () => {
        Object.assign(s, { unique: s.unique, sorted: s.sorted }, p.s)
        inputs.min.value = String(s.min)
        inputs.max.value = String(s.max)
        inputs.count.value = String(s.count)
        uniqueToggle.querySelector('input')!.checked = s.unique
        sortedToggle.querySelector('input')!.checked = s.sorted
        persist()
        label()
        generate()
      }),
    )
    const uniqueToggle = toggle('Sin repetir', s.unique, (v) => ((s.unique = v), persist()), 'Cada número sale una sola vez.')
    const sortedToggle = toggle('Ordenar de menor a mayor', s.sorted, (v) => ((s.sorted = v), persist()))

    root.append(
      h(
        'div',
        { class: 'tool' },
        stage,
        h(
          'div',
          { class: 'side' },
          h(
            'section',
            { class: 'card stack' },
            h('h2', null, '⚙️ Rango'),
            h('div', { class: 'row three' }, labeled('Desde', inputs.min), labeled('Hasta', inputs.max), labeled('Cuántos', inputs.count)),
            error,
            uniqueToggle,
            sortedToggle,
            h('div', { class: 'chips' }, presetChips),
          ),
          history.el,
        ),
      ),
    )
    label()

    function label() {
      button.textContent = s.count > 1 ? '🔢 Sacar números' : '🔢 Sacar número'
    }

    function validate(): string | null {
      if (![s.min, s.max, s.count].every(Number.isInteger)) return 'Usa solo números enteros.'
      if (Math.abs(s.min) > LIMIT || Math.abs(s.max) > LIMIT) return 'El rango es demasiado grande.'
      if (s.count < 1 || s.count > MAX_COUNT) return `Puedes sacar de 1 a ${MAX_COUNT} números a la vez.`
      const range = Math.abs(s.max - s.min) + 1
      if (s.unique && s.count > range) return `Entre ${Math.min(s.min, s.max)} y ${Math.max(s.min, s.max)} solo hay ${range} números distintos.`
      return null
    }

    function generate() {
      if (running) return
      const problem = validate()
      error.textContent = problem ?? ''
      if (problem) return
      const numbers = randomNumbers(s.min, s.max, s.count, s.unique)
      if (s.sorted) numbers.sort((a, b) => a - b)
      last = numbers
      running = true
      button.disabled = true
      copyBtn.hidden = true
      const lo = Math.min(s.min, s.max)
      const span = Math.abs(s.max - s.min) + 1
      const big = numbers.length === 1
      const els = numbers.map((n, i) => {
        const el = h('div', { class: `ball${big ? ' big' : ''} ${digits(n)}`, style: { '--c': PALETTE[i % PALETTE.length] } }, '?')
        el.dataset.final = String(n)
        return el
      })
      balls.replaceChildren(...els)
      const animate = !reducedMotion() && numbers.length <= 60
      const step = Math.min(160, 1500 / numbers.length)
      els.forEach((el, i) => {
        if (!animate) return finish(el)
        const spin = window.setInterval(() => {
          el.textContent = String(lo + Math.floor(Math.random() * span))
        }, 55)
        timers.push(spin, window.setTimeout(() => (clearInterval(spin), finish(el)), 650 + i * step))
      })
      const doneAt = animate ? 650 + (els.length - 1) * step + 80 : 0
      timers.push(
        window.setTimeout(() => {
          running = false
          button.disabled = false
          copyBtn.hidden = numbers.length < 2
          const range = `${lo}–${Math.max(s.min, s.max)}`
          history.add(`${range}: ${numbers.length > 12 ? numbers.slice(0, 12).join(', ') + '…' : numbers.join(', ')}`)
        }, doneAt),
      )
    }

    function finish(el: HTMLElement) {
      el.textContent = el.dataset.final!
      el.classList.add('done')
      pop()
    }

    return {
      primary: generate,
      destroy: () => timers.forEach((t) => (clearTimeout(t), clearInterval(t))),
    }
  },
}

function digits(n: number): string {
  const length = String(n).length
  return length >= 6 ? 'd6' : length >= 4 ? `d${length}` : ''
}
