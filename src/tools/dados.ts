import { h, svg } from '../ui/dom'
import { History } from '../ui/history'
import { group, segmented, stepper } from '../ui/controls'
import { toast } from '../ui/toast'
import { pop, rattle } from '../ui/sound'
import { reducedMotion } from '../ui/motion'
import { load, save } from '../lib/storage'
import { randomBetween } from '../lib/random'
import { summarizeDice } from '../lib/dice'
import { inkFor } from '../lib/colors'
import type { Tool } from './types'

const SIDES = [4, 6, 8, 10, 12, 20] as const
type Sides = (typeof SIDES)[number]

const PIPS: Record<number, number[]> = {
  1: [5],
  2: [1, 9],
  3: [1, 5, 9],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9],
}
/** Giro del cubo (X, Y) que deja cada cara de frente. */
const FACE: Record<number, [number, number]> = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] }

const POLY: Record<Exclude<Sides, 6>, { points: string; color: string; y: number; inner?: string }> = {
  4: { points: '50,6 96,90 4,90', color: '#ff8c42', y: 64 },
  8: { points: '50,3 96,50 50,97 4,50', color: '#06d6a0', y: 51, inner: '4,50 96,50' },
  10: { points: '50,3 96,42 50,97 4,42', color: '#4cc9f0', y: 50 },
  12: { points: '50,3 97,37 79,95 21,95 3,37', color: '#7b2cbf', y: 57 },
  20: { points: '50,2 94,26 94,74 50,98 6,74 6,26', color: '#f72585', y: 59, inner: '50,22 82,74 18,74' },
}

class Die {
  readonly el: HTMLButtonElement
  value: number
  held = false
  private readonly body: HTMLElement
  private readonly cube: HTMLElement | null = null
  private readonly poly: SVGSVGElement | null = null
  private readonly label: SVGTextElement | null = null
  private rx = 0
  private ry = 0
  private flicker = 0

  constructor(
    readonly sides: Sides,
    value: number,
    onToggle: (die: Die) => void,
  ) {
    this.value = value
    this.body = h('span', { class: 'die-body' })
    if (sides === 6) {
      this.cube = h(
        'span',
        { class: 'cube' },
        [1, 2, 3, 4, 5, 6].map((f) => h('span', { class: `face f${f}` }, PIPS[f].map((p) => h('span', { class: `pip p${p}` })))),
      )
      this.body.append(this.cube)
    } else {
      const p = POLY[sides]
      this.poly = svg(
        `<svg class="poly" viewBox="0 0 100 100" aria-hidden="true"><polygon class="poly-shape" points="${p.points}" fill="${p.color}"/>${
          p.inner ? `<polygon points="${p.inner}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2.5" stroke-linejoin="round"/>` : ''
        }<text class="poly-text" x="50" y="${p.y}" fill="${inkFor(p.color)}"></text></svg>`,
      )
      this.label = this.poly.querySelector('text')
      this.body.append(this.poly)
    }
    this.el = h('button', { type: 'button', class: 'die', 'aria-pressed': 'false', onclick: () => onToggle(this) }, this.body, h('span', { class: 'die-tag' }, 'Guardado'))
    this.show(value, false)
  }

  setHeld(held: boolean): void {
    this.held = held
    this.el.setAttribute('aria-pressed', String(held))
    this.describe()
  }

  roll(value: number, ms: number): void {
    this.value = value
    this.body.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-44px)', offset: 0.3, easing: 'ease-in' },
        { transform: 'translateY(0)', offset: 0.62, easing: 'ease-out' },
        { transform: 'translateY(-10px)', offset: 0.8, easing: 'ease-in' },
        { transform: 'translateY(0)' },
      ],
      { duration: ms, easing: 'ease-out' },
    )
    if (this.poly && this.label) {
      this.poly.animate(
        [{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(420deg) scale(.85)', offset: 0.6 }, { transform: 'rotate(720deg) scale(1)' }],
        { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)' },
      )
      clearInterval(this.flicker)
      this.flicker = window.setInterval(() => {
        this.label!.textContent = String(1 + Math.floor(Math.random() * this.sides))
      }, 70)
      setTimeout(() => {
        clearInterval(this.flicker)
        this.show(value, true)
      }, ms * 0.75)
    } else this.show(value, true, ms)
  }

  stop(): void {
    clearInterval(this.flicker)
  }

  private show(value: number, animate: boolean, ms = 0): void {
    this.value = value
    this.describe()
    if (this.cube) {
      const [bx, by] = FACE[value]
      if (animate) {
        this.rx = nextAngle(this.rx, bx, 2 + Math.floor(Math.random() * 2))
        this.ry = nextAngle(this.ry, by, 1 + Math.floor(Math.random() * 2))
      } else {
        this.rx = bx
        this.ry = by
      }
      const tilt = Math.round(Math.random() * 24 - 12)
      this.cube.style.transitionDuration = animate ? `${ms}ms` : '0ms'
      this.cube.style.transform = `rotateX(-14deg) rotateY(18deg) rotateZ(${tilt}deg) rotateX(${this.rx}deg) rotateY(${this.ry}deg)`
    } else if (this.label) this.label.textContent = String(value)
  }

  private describe(): void {
    this.el.setAttribute('aria-label', `Dado de ${this.sides} caras: ${this.value}${this.held ? ' (guardado)' : ''}`)
  }
}

/** El menor ángulo equivalente a [base] que da al menos [turns] vueltas más. */
function nextAngle(current: number, base: number, turns: number): number {
  return base + 360 * Math.ceil((current + 360 * turns - base) / 360)
}

export const dados: Tool = {
  id: 'dados',
  name: 'Dados',
  emoji: '🎲',
  title: 'Lanzar dados',
  description: 'Elige cuántos dados y de cuántas caras. Toca un dado para guardarlo y volver a lanzar solo los demás.',
  mount(root) {
    const settings = load('dados', { count: 2, sides: 6 as Sides })
    if (!SIDES.includes(settings.sides)) settings.sides = 6
    const persist = () => save('dados', settings)
    const history = new History('dados')
    let dice: Die[] = []
    let rolling = false
    let rolled = false
    let timer = 0

    const tray = h('div', { class: 'dice-tray' })
    const total = h('strong', null, '—')
    const breakdown = h('span', { class: 'breakdown' }, 'Toca «Lanzar» para empezar')
    const badge = h('span', { class: 'badge', hidden: true })
    const button = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => roll() }, '🎲 Lanzar dados')
    const stage = h(
      'section',
      { class: 'card stage' },
      tray,
      h('div', { class: 'dice-total', 'aria-live': 'polite' }, h('span', { class: 'total-label' }, 'Total'), total, breakdown, badge),
      button,
      h('p', { class: 'hint' }, 'Toca un dado para guardarlo: no se vuelve a lanzar.'),
    )

    const count = stepper('Cantidad de dados', {
      min: 1,
      max: 12,
      value: settings.count,
      onChange: (v) => ((settings.count = v), persist(), build()),
    })
    const sides = segmented(
      'Tipo de dado',
      SIDES.map((s) => ({ value: s, label: `D${s}` })),
      settings.sides,
      (v) => ((settings.sides = v), persist(), build()),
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
            h('h2', null, '⚙️ Tus dados'),
            count.el,
            group('Tipo de dado', sides.el),
            h('p', { class: 'hint' }, 'D6 es el dado de siempre. D4, D8, D10, D12 y D20 son los de los juegos de rol.'),
          ),
          history.el,
        ),
      ),
    )
    build()

    function build() {
      dice.forEach((d) => d.stop())
      dice = Array.from({ length: settings.count }, () => new Die(settings.sides, randomBetween(1, settings.sides), toggleHold))
      tray.replaceChildren(...dice.map((d) => d.el))
      tray.classList.toggle('many', settings.count > 4)
      rolled = false
      total.textContent = '—'
      breakdown.textContent = 'Toca «Lanzar» para empezar'
      badge.hidden = true
    }

    function toggleHold(die: Die) {
      if (rolling) return
      if (!rolled) return roll()
      if (dice.length === 1) return roll()
      die.setHeld(!die.held)
    }

    function roll() {
      if (rolling) return
      const targets = dice.filter((d) => !d.held)
      if (!targets.length) {
        toast('Todos los dados están guardados: toca uno para soltarlo')
        return
      }
      const ms = reducedMotion() ? 300 : 1150
      rolling = true
      button.disabled = true
      badge.hidden = true
      total.textContent = '…'
      breakdown.textContent = ''
      rattle(4 + Math.min(targets.length, 6))
      targets.forEach((d) => d.roll(randomBetween(1, settings.sides), ms))
      timer = window.setTimeout(() => {
        rolling = false
        rolled = true
        button.disabled = false
        const values = dice.map((d) => d.value)
        const summary = summarizeDice(values, settings.sides)
        total.textContent = String(summary.total)
        total.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.15)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 380 })
        breakdown.textContent = values.length > 1 ? values.join(' + ') : `D${settings.sides}`
        badge.textContent = summary.label ?? ''
        badge.hidden = !summary.label
        pop()
        const name = `${values.length > 1 ? values.length : ''}D${settings.sides}`
        history.add(values.length > 1 ? `${name}: ${values.join(' + ')} = ${summary.total}` : `${name}: ${summary.total}`)
      }, ms + 60)
    }

    return {
      primary: roll,
      destroy: () => {
        clearTimeout(timer)
        dice.forEach((d) => d.stop())
      },
    }
  },
}
