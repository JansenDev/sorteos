import { h } from './dom'
import { beep, buzzer, pop } from './sound'
import { vibrate } from './gameScreen'

/** Cronómetro para los retos con tiempo. Se detiene solo cuando deja de verse. */
export function timerBox(seconds: number): HTMLElement {
  const label = `⏱️ Iniciar ${seconds} s`
  let interval = 0
  const btn = h('button', { type: 'button', class: 'help-btn timer-btn', onclick: () => (interval ? stop(label) : start()) }, label)

  function stop(text: string) {
    clearInterval(interval)
    interval = 0
    btn.textContent = text
    btn.classList.remove('running')
  }
  function start() {
    const end = performance.now() + seconds * 1000
    let shown = seconds
    pop()
    btn.classList.add('running')
    btn.textContent = `${seconds} · Detener`
    interval = window.setInterval(() => {
      if (!btn.getClientRects().length) return stop(label)
      const left = Math.ceil((end - performance.now()) / 1000)
      if (left <= 0) {
        buzzer()
        vibrate([200, 80, 200])
        return stop('⏰ ¡Tiempo! · Repetir')
      }
      if (left === shown) return
      shown = left
      btn.textContent = `${left} · Detener`
      if (left <= 3) beep()
    }, 100)
  }
  return h('div', { class: 'timer-box' }, btn)
}
