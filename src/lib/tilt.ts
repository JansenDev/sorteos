/** Hacia dónde queda «arriba» visto desde el celular: x = lado derecho, y = borde superior, z = pantalla. */
export interface Up {
  x: number
  y: number
  z: number
}

const RAD = Math.PI / 180

/** Desde los ángulos beta y gamma de DeviceOrientationEvent (en grados). */
export function upVector(beta: number, gamma: number): Up {
  const b = beta * RAD
  const g = gamma * RAD
  return { x: -Math.cos(b) * Math.sin(g), y: Math.sin(b), z: Math.cos(b) * Math.cos(g) }
}

/** Inclinación de la pantalla en grados: 0 = vertical, 90 = mira al techo, −90 = mira al piso. */
export function screenTilt(up: Up): number {
  return Math.asin(Math.min(1, Math.max(-1, up.z))) / RAD
}

/** Giro para que el texto quede derecho si la página sigue en vertical con el celular acostado; null = no cambiar. */
export function uprightRotation(up: Up): 0 | 90 | -90 | null {
  if (Math.abs(up.z) > 0.5) return null
  if (Math.abs(up.x) < Math.abs(up.y)) return 0
  return up.x > 0 ? 90 : -90
}

export type Gesture = 'acierto' | 'paso'

const TRIGGER = 40
const NEUTRAL = 22

/** Convierte la inclinación en gestos: uno por movimiento, hasta volver a la posición vertical. */
export class TiltDetector {
  private ready = false

  /** true si el celular volvió a quedar vertical y puede leer otro gesto. */
  get armed(): boolean {
    return this.ready
  }

  feed(tilt: number): Gesture | null {
    if (!this.ready) {
      if (Math.abs(tilt) <= NEUTRAL) this.ready = true
      return null
    }
    if (Math.abs(tilt) < TRIGGER) return null
    this.ready = false
    return tilt < 0 ? 'acierto' : 'paso'
  }
}
