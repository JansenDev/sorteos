import { h } from '../ui/dom'
import { History } from '../ui/history'
import { chip, labeled } from '../ui/controls'
import { clink } from '../ui/sound'
import { reducedMotion } from '../ui/motion'
import { load, save } from '../lib/storage'
import { randomInt } from '../lib/random'
import type { Tool } from './types'

const PRESETS: [string, string][] = [
  ['Cara', 'Sello'],
  ['Sí', 'No'],
  ['Yo', 'Tú'],
  ['Hoy', 'Mañana'],
]

export const moneda: Tool = {
  id: 'moneda',
  name: 'Moneda',
  emoji: '🪙',
  title: 'Cara o sello',
  description: 'Lanza una moneda al aire. Puedes cambiar el nombre de cada lado para decidir cualquier cosa.',
  mount(root) {
    const state = load('moneda', { labels: ['Cara', 'Sello'] as [string, string], counts: [0, 0] as [number, number] })
    const persist = () => save('moneda', state)
    const history = new History('moneda')
    let rotation = 0
    let flipping = false
    let streak = { side: -1, n: 0 }
    let timer = 0

    const faceText = [h('span', { class: 'coin-label' }), h('span', { class: 'coin-label' })]
    const coin = h(
      'div',
      { class: 'coin' },
      h('div', { class: 'coin-face front' }, h('span', { class: 'coin-mark', 'aria-hidden': 'true' }, '★'), faceText[0]),
      h('div', { class: 'coin-face back' }, h('span', { class: 'coin-mark', 'aria-hidden': 'true' }, '✦'), faceText[1]),
    )
    const toss = h('button', { type: 'button', class: 'coin-toss', 'aria-label': 'Lanzar la moneda', onclick: () => flip() }, coin)
    const shadow = h('div', { class: 'coin-shadow', 'aria-hidden': 'true' })
    const result = h('p', { class: 'coin-result', 'aria-live': 'polite' })
    const stats = h('div', { class: 'coin-stats' })
    const button = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => flip() }, '🪙 Lanzar moneda')
    const stage = h('section', { class: 'card stage' }, h('div', { class: 'coin-stage' }, toss, shadow), result, button, stats)

    const inputs = state.labels.map((value, i) =>
      h('input', {
        type: 'text',
        class: 'text-input',
        maxlength: 16,
        value,
        oninput: (e: Event) => {
          state.labels[i] = (e.target as HTMLInputElement).value.trim() || (i === 0 ? 'Cara' : 'Sello')
          persist()
          paint()
        },
      }),
    )
    const presetChips = PRESETS.map(([a, b]) =>
      chip(`${a} / ${b}`, () => {
        state.labels = [a, b]
        inputs[0].value = a
        inputs[1].value = b
        state.counts = [0, 0]
        streak = { side: -1, n: 0 }
        persist()
        paint()
      }),
    )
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
            h('h2', null, '✏️ Los dos lados'),
            h('div', { class: 'row' }, labeled('Lado dorado', inputs[0]), labeled('Lado plateado', inputs[1])),
            h('div', { class: 'chips' }, presetChips),
            h(
              'button',
              {
                type: 'button',
                class: 'btn btn-sm',
                onclick: () => {
                  state.counts = [0, 0]
                  streak = { side: -1, n: 0 }
                  persist()
                  paint()
                },
              },
              '↺ Reiniciar conteo',
            ),
          ),
          history.el,
        ),
      ),
    )
    result.textContent = `¿${state.labels[0]} o ${state.labels[1]}?`
    paint()

    function paint() {
      faceText[0].textContent = state.labels[0]
      faceText[1].textContent = state.labels[1]
      const total = state.counts[0] + state.counts[1]
      const pct = (n: number) => (total ? ` (${Math.round((n / total) * 100)} %)` : '')
      stats.replaceChildren(
        h('span', { class: 'stat' }, `${state.labels[0]}: ${state.counts[0]}${pct(state.counts[0])}`),
        h('span', { class: 'stat' }, `${state.labels[1]}: ${state.counts[1]}${pct(state.counts[1])}`),
        ...(streak.n > 1 ? [h('span', { class: 'stat hot' }, `🔥 ${streak.n} seguidas`)] : []),
      )
    }

    function flip() {
      if (flipping) return
      flipping = true
      button.disabled = true
      const side = randomInt(2)
      const base = side === 0 ? 0 : 180
      const ms = reducedMotion() ? 450 : 1700
      rotation = base + 360 * Math.ceil((rotation + 360 * (5 + randomInt(2)) - base) / 360)
      coin.style.transitionDuration = `${Math.round(ms * 0.78)}ms`
      coin.style.transform = `rotateX(${rotation}deg)`
      toss.animate(
        [
          { transform: 'translateY(0) scale(1)', easing: 'cubic-bezier(.2,.7,.4,1)' },
          { transform: 'translateY(-105px) scale(1.1)', offset: 0.42, easing: 'cubic-bezier(.6,0,.8,.4)' },
          { transform: 'translateY(0) scale(1)', offset: 0.78, easing: 'ease-out' },
          { transform: 'translateY(-16px) scale(1)', offset: 0.88, easing: 'ease-in' },
          { transform: 'translateY(0) scale(1)' },
        ],
        { duration: ms },
      )
      shadow.animate(
        [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(.5)', opacity: 0.35, offset: 0.42 },
          { transform: 'scale(1)', opacity: 1, offset: 0.78 },
          { transform: 'scale(.9)', offset: 0.88 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: ms },
      )
      result.textContent = '…'
      timer = window.setTimeout(clink, ms * 0.78)
      timer = window.setTimeout(() => {
        flipping = false
        button.disabled = false
        state.counts[side]++
        streak = streak.side === side ? { side, n: streak.n + 1 } : { side, n: 1 }
        persist()
        const label = state.labels[side]
        result.textContent = `¡${label}!`
        result.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'ease-out' })
        history.add(label)
        paint()
      }, ms)
    }

    return { primary: flip, destroy: () => clearTimeout(timer) }
  },
}
