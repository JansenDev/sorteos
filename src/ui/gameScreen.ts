import { h, append, type Child } from './dom'

export interface GameScreen {
  /** Cambia el contenido (el botón de salir se queda). */
  show(className: string, ...children: Child[]): void
  /** Color de fondo de toda la pantalla; sin valor, el normal. */
  tone(color: string | null, ink?: string): void
  /** Gira el contenido cuando la página sigue en vertical con el celular acostado. */
  rotate(deg: 0 | 90 | -90): void
  close(): void
}

type LockableOrientation = ScreenOrientation & { lock?: (o: string) => Promise<void> }

/** Pantalla que cubre todo mientras se juega: sin apagarse y, si se puede, en pantalla completa. */
export function openGameScreen(o: { label: string; landscape?: boolean; onExit: () => void }): GameScreen {
  const app = document.getElementById('app')!
  const body = h('div', { class: 'game-body' })
  const exit = h('button', { type: 'button', class: 'game-exit', 'aria-label': 'Salir del juego', title: 'Salir', onclick: () => o.onExit() }, '✕')
  const inner = h('div', { class: 'game-inner' }, body, exit)
  const el = h('div', { class: 'game', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.label, tabindex: '-1' }, inner)
  let closed = false
  let lock: WakeLockSentinel | null = null

  const keepAwake = async () => {
    if (closed || document.hidden) return
    try {
      const l = await navigator.wakeLock?.request('screen')
      if (closed) void l?.release()
      else lock = l ?? null
    } catch {
      // Sin permiso o con poca batería: la pantalla se apagará como siempre.
    }
  }
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && o.onExit()

  document.body.append(el)
  document.body.classList.add('playing')
  app.inert = true
  el.focus()
  document.addEventListener('visibilitychange', keepAwake)
  document.addEventListener('keydown', onKey)
  void keepAwake()
  void document.documentElement
    .requestFullscreen?.()
    .then(() => {
      if (closed) return document.exitFullscreen()
      if (o.landscape) return (screen.orientation as LockableOrientation | undefined)?.lock?.('landscape')
    })
    .catch(() => {})

  return {
    show(className, ...children) {
      body.className = `game-body ${className}`
      body.replaceChildren()
      append(body, children)
      body.scrollTop = 0
    },
    tone(color, ink) {
      el.style.background = color ?? ''
      el.style.color = ink ?? ''
    },
    rotate(deg) {
      inner.classList.toggle('turned', deg !== 0)
      inner.style.setProperty('--turn', `${deg}deg`)
    },
    close() {
      if (closed) return
      closed = true
      document.removeEventListener('visibilitychange', keepAwake)
      document.removeEventListener('keydown', onKey)
      void lock?.release().catch(() => {})
      app.inert = false
      document.body.classList.remove('playing')
      el.remove()
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    },
  }
}

export const vibrate = (pattern: number | number[]): void => void navigator.vibrate?.(pattern)
