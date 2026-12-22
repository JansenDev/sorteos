import { h, svg } from './dom'
import { inkFor, segmentColor } from '../lib/colors'
import { TAU, indexAtPointer, targetRotation } from '../lib/wheelMath'

const FONT = "ui-rounded, 'SF Pro Rounded', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
const BULBS = 24

/** Rueda dibujada en canvas, con el puntero arriba y un botón al centro. */
export class Wheel {
  readonly el: HTMLElement
  spinning = false
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly pointer: SVGSVGElement
  readonly hub: HTMLButtonElement
  private readonly observer: ResizeObserver
  private items: string[] = []
  private rotation = 0
  private highlight = -1
  private raf = 0

  constructor(o: { hubLabel: string; onSpin: () => void; onTick?: () => void; emptyLabel: string }) {
    this.onTick = o.onTick
    this.emptyLabel = o.emptyLabel
    this.canvas = h('canvas', { class: 'wheel-canvas', role: 'img', 'aria-label': 'Ruleta' })
    this.canvas.addEventListener('click', o.onSpin)
    this.ctx = this.canvas.getContext('2d')!
    this.pointer = svg(
      `<svg class="wheel-pointer" viewBox="0 0 40 52" aria-hidden="true"><path d="M20 49 L5 10 Q20 -3 35 10 Z" fill="#fff" stroke="#1c1838" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="13" r="5" fill="#ff3d7f"/></svg>`,
    )
    this.hub = h('button', { type: 'button', class: 'wheel-hub', onclick: o.onSpin }, o.hubLabel)
    this.el = h('div', { class: 'wheel' }, this.canvas, this.pointer, this.hub)
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(this.el)
  }

  private readonly onTick?: () => void
  private readonly emptyLabel: string

  setItems(items: readonly string[]): void {
    if (this.spinning) return
    this.items = items.slice()
    this.highlight = -1
    this.canvas.setAttribute('aria-label', `Ruleta con ${items.length} opciones`)
    this.draw()
  }

  /** Gira hasta que el puntero quede en [index]. */
  spin(index: number, durationMs: number, spins: number, offset: number): Promise<void> {
    const n = this.items.length
    this.spinning = true
    this.highlight = -1
    const from = this.rotation
    const to = targetRotation(from, index, n, offset, spins)
    const start = performance.now()
    let last = indexAtPointer(from, n)
    return new Promise((resolve) => {
      const frame = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs)
        this.rotation = from + (to - from) * easeOut(t)
        const current = indexAtPointer(this.rotation, n)
        if (current !== last) {
          last = current
          this.onTick?.()
          this.flap()
        }
        this.draw()
        if (t < 1) {
          this.raf = requestAnimationFrame(frame)
          return
        }
        this.rotation = to % TAU
        this.spinning = false
        this.highlight = index
        this.draw()
        resolve()
      }
      this.raf = requestAnimationFrame(frame)
    })
  }

  destroy(): void {
    cancelAnimationFrame(this.raf)
    this.observer.disconnect()
  }

  private flap(): void {
    this.pointer.animate([{ transform: 'translateX(-50%) rotate(-16deg)' }, { transform: 'translateX(-50%) rotate(0deg)' }], {
      duration: 140,
      easing: 'ease-out',
    })
  }

  private resize(): void {
    const width = this.el.clientWidth
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
    const size = Math.round(width * dpr)
    if (!size || size === this.canvas.width) return
    this.canvas.width = this.canvas.height = size
    this.draw()
  }

  private draw(): void {
    const { ctx } = this
    const s = this.canvas.width
    if (!s) return
    const c = s / 2
    const rim = c * 0.99
    const r = c * 0.9
    ctx.clearRect(0, 0, s, s)

    const ring = ctx.createLinearGradient(0, 0, s, s)
    ring.addColorStop(0, '#2c2560')
    ring.addColorStop(1, '#120f28')
    ctx.beginPath()
    ctx.arc(c, c, rim, 0, TAU)
    ctx.fillStyle = ring
    ctx.fill()

    const n = this.items.length
    if (n === 0) {
      ctx.beginPath()
      ctx.arc(c, c, r, 0, TAU)
      ctx.fillStyle = '#d9d4ef'
      ctx.fill()
      ctx.fillStyle = '#6c6889'
      ctx.font = `700 ${r * 0.075}px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(this.emptyLabel, c, c + r * 0.42)
    } else {
      const seg = TAU / n
      for (let i = 0; i < n; i++) {
        const a0 = this.rotation + i * seg
        ctx.beginPath()
        ctx.moveTo(c, c)
        ctx.arc(c, c, r, a0, a0 + seg)
        ctx.closePath()
        ctx.fillStyle = segmentColor(i, n)
        ctx.fill()
        if (this.highlight >= 0 && i !== this.highlight) {
          ctx.fillStyle = 'rgba(12, 9, 32, 0.5)'
          ctx.fill()
        }
      }
      if (n > 1 && n <= 80) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'
        ctx.lineWidth = Math.max(1, s * 0.0028)
        for (let i = 0; i < n; i++) {
          const a = this.rotation + i * seg
          ctx.beginPath()
          ctx.moveTo(c, c)
          ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r)
          ctx.stroke()
        }
      }
      const shine = ctx.createRadialGradient(c * 0.8, c * 0.55, 0, c, c, r)
      shine.addColorStop(0, 'rgba(255, 255, 255, 0.22)')
      shine.addColorStop(0.6, 'rgba(255, 255, 255, 0.04)')
      shine.addColorStop(1, 'rgba(0, 0, 0, 0.12)')
      ctx.beginPath()
      ctx.arc(c, c, r, 0, TAU)
      ctx.fillStyle = shine
      ctx.fill()

      const dpr = s / Math.max(1, this.el.clientWidth)
      const size = Math.min(r * 0.1, seg * r * 0.36)
      if (size >= 7 * dpr) {
        ctx.font = `800 ${size}px ${FONT}`
        ctx.textAlign = 'right'
        ctx.textBaseline = 'middle'
        const maxWidth = r * 0.64
        for (let i = 0; i < n; i++) {
          ctx.save()
          ctx.translate(c, c)
          ctx.rotate(this.rotation + (i + 0.5) * seg)
          const dim = this.highlight >= 0 && i !== this.highlight
          ctx.fillStyle = dim ? 'rgba(255, 255, 255, 0.55)' : inkFor(segmentColor(i, n))
          ctx.fillText(fit(ctx, this.items[i], maxWidth), r * 0.92, size * 0.04)
          ctx.restore()
        }
      }
    }

    const bulbRadius = (rim + r) / 2
    for (let k = 0; k < BULBS; k++) {
      const a = (k / BULBS) * TAU
      const x = c + Math.cos(a) * bulbRadius
      const y = c + Math.sin(a) * bulbRadius
      ctx.beginPath()
      ctx.arc(x, y, (rim - r) * 0.2, 0, TAU)
      ctx.fillStyle = k % 2 === 0 ? '#ffe7a3' : '#ffffff'
      ctx.shadowColor = 'rgba(255, 220, 120, 0.9)'
      ctx.shadowBlur = (rim - r) * 0.5
      ctx.fill()
      ctx.shadowBlur = 0
    }
  }
}

/** Frena suave al final, como una ruleta de verdad. */
function easeOut(t: number): number {
  return 1 - (1 - t) ** 4
}

function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  const chars = Array.from(text)
  let lo = 0
  let hi = chars.length
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (ctx.measureText(chars.slice(0, mid).join('') + '…').width <= maxWidth) lo = mid
    else hi = mid - 1
  }
  return chars.slice(0, lo).join('').trimEnd() + '…'
}
