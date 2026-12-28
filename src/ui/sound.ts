import { load, save } from '../lib/storage'

/** Sonidos sintetizados con Web Audio: sin archivos y funcionan sin internet. */
let ctx: AudioContext | null = null
let enabled = load('sonido', true)
let lastTick = 0
let noise: AudioBuffer | null = null

export const isSoundOn = (): boolean => enabled

export function setSound(on: boolean): void {
  enabled = on
  save('sonido', on)
}

function audio(): AudioContext | null {
  if (!enabled) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(c: AudioContext, freq: number, start: number, duration: number, type: OscillatorType, gain: number): void {
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(gain, start + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(g).connect(c.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

/** Clic de la ruleta al pasar cada separación. */
export function tick(): void {
  const c = audio()
  if (!c) return
  const now = performance.now()
  if (now - lastTick < 38) return
  lastTick = now
  tone(c, 1400 + Math.random() * 250, c.currentTime, 0.035, 'triangle', 0.16)
}

function noiseBuffer(c: AudioContext): AudioBuffer {
  if (!noise) {
    noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.07), c.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2
  }
  return noise
}

/** Dados chocando. */
export function rattle(hits = 7, spanMs = 750): void {
  const c = audio()
  if (!c) return
  for (let i = 0; i < hits; i++) {
    const at = c.currentTime + (i / hits) * (spanMs / 1000) + Math.random() * 0.04
    const src = c.createBufferSource()
    src.buffer = noiseBuffer(c)
    const filter = c.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1500 + Math.random() * 2200
    filter.Q.value = 2.5
    const g = c.createGain()
    g.gain.value = 0.55 * (1 - (i / hits) * 0.6)
    src.connect(filter).connect(g).connect(c.destination)
    src.start(at)
  }
}

/** Moneda al caer. */
export function clink(): void {
  const c = audio()
  if (!c) return
  const t = c.currentTime
  tone(c, 2637, t, 0.55, 'sine', 0.1)
  tone(c, 3520, t + 0.01, 0.4, 'sine', 0.05)
  tone(c, 5274, t + 0.02, 0.25, 'sine', 0.025)
}

/** Algo que aparece (un número, un ganador). */
export function pop(): void {
  const c = audio()
  if (!c) return
  const t = c.currentTime
  tone(c, 660, t, 0.1, 'sine', 0.2)
  tone(c, 990, t + 0.035, 0.1, 'sine', 0.12)
}

/** Fanfarria corta del resultado. */
export function fanfare(): void {
  const c = audio()
  if (!c) return
  const t = c.currentTime
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, t + i * 0.1, i === 3 ? 0.7 : 0.16, 'triangle', 0.14))
  tone(c, 1318.5, t + 0.3, 0.6, 'sine', 0.05)
}

/** Acierto en un juego. */
export function correct(): void {
  const c = audio()
  if (!c) return
  tone(c, 784, c.currentTime, 0.12, 'triangle', 0.25)
  tone(c, 1175, c.currentTime + 0.1, 0.25, 'triangle', 0.25)
}

/** Pasar o fallar. */
export function skipped(): void {
  const c = audio()
  if (!c) return
  tone(c, 330, c.currentTime, 0.14, 'triangle', 0.22)
  tone(c, 233, c.currentTime + 0.11, 0.22, 'triangle', 0.22)
}

/** Pitido de la cuenta regresiva. */
export function beep(high = false): void {
  const c = audio()
  if (c) tone(c, high ? 1047 : 587, c.currentTime, high ? 0.35 : 0.13, 'square', 0.07)
}

/** Se acabó el tiempo. */
export function buzzer(): void {
  const c = audio()
  if (!c) return
  tone(c, 196, c.currentTime, 0.7, 'sawtooth', 0.13)
  tone(c, 147, c.currentTime, 0.7, 'square', 0.07)
}
