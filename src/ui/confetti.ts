import { h } from './dom'
import { reducedMotion } from './motion'

const COLORS = ['#ff4d6d', '#6d4aff', '#ffc233', '#06d6a0', '#4cc9f0', '#ff8c42', '#f72585']

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  w: number
  h: number
  color: string
  round: boolean
}

/** Lluvia de confeti desde las dos esquinas de abajo. */
/** Quita el confeti que siga cayendo (al cambiar de herramienta). */
export function clearConfetti(): void {
  document.querySelectorAll('canvas.confetti').forEach((c) => c.remove())
}

export function confetti(amount = 170): void {
  if (reducedMotion()) return
  const canvas = h('canvas', { class: 'confetti', 'aria-hidden': 'true' })
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas.remove()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = window.innerWidth
  const H = window.innerHeight
  canvas.width = W * dpr
  canvas.height = H * dpr
  ctx.scale(dpr, dpr)

  const pieces: Piece[] = Array.from({ length: amount }, (_, i) => {
    const left = i % 2 === 0
    const speed = 9 + Math.random() * 11
    const angle = (left ? -1 : -1) * (Math.PI / 2 - (left ? 1 : -1) * (0.25 + Math.random() * 0.55))
    return {
      x: left ? -10 : W + 10,
      y: H * (0.7 + Math.random() * 0.2),
      vx: Math.cos(angle) * speed * (W / 900 + 0.6),
      vy: Math.sin(angle) * speed * (H / 900 + 0.5),
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      w: 6 + Math.random() * 6,
      h: 9 + Math.random() * 8,
      color: COLORS[i % COLORS.length],
      round: Math.random() < 0.25,
    }
  })

  const start = performance.now()
  const frame = (now: number) => {
    const elapsed = now - start
    ctx.clearRect(0, 0, W, H)
    let alive = 0
    for (const p of pieces) {
      p.vy += 0.32
      p.vx *= 0.985
      p.vy *= 0.985
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      if (p.y > H + 30) continue
      alive++
      ctx.save()
      ctx.globalAlpha = Math.max(0, Math.min(1, (4200 - elapsed) / 900))
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillStyle = p.color
      if (p.round) {
        ctx.beginPath()
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2)
        ctx.fill()
      } else ctx.fillRect(-p.w / 2, (-p.h / 2) * Math.abs(Math.cos(p.rot * 2)), p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + 1)
      ctx.restore()
    }
    if (alive > 0 && elapsed < 4200) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}
