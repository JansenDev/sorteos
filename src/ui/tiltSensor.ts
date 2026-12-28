import { upVector, type Up } from '../lib/tilt'

export type SensorState = 'listo' | 'denegado' | 'sin-sensor'

type PermissionEvent = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<PermissionState> }

/**
 * Empieza a leer la inclinación. En iPhone hay que llamarla dentro de un toque: ahí sale el permiso.
 */
export async function startTilt(onMove: (up: Up) => void): Promise<{ state: SensorState; stop: () => void }> {
  const none = (state: SensorState) => ({ state, stop: () => {} })
  if (typeof DeviceOrientationEvent === 'undefined') return none('sin-sensor')
  const ask = (DeviceOrientationEvent as PermissionEvent).requestPermission
  if (ask) {
    try {
      if ((await ask.call(DeviceOrientationEvent)) !== 'granted') return none('denegado')
    } catch {
      return none('denegado')
    }
  }
  return new Promise((resolve) => {
    let found = false
    const listen = (e: DeviceOrientationEvent) => {
      // Las computadoras mandan un evento vacío: no cuenta como sensor.
      if (e.beta == null || e.gamma == null) return
      if (!found) {
        found = true
        clearTimeout(timer)
        resolve({ state: 'listo', stop })
      }
      onMove(upVector(e.beta, e.gamma))
    }
    const stop = () => window.removeEventListener('deviceorientation', listen)
    const timer = setTimeout(() => {
      stop()
      resolve(none('sin-sensor'))
    }, 1000)
    window.addEventListener('deviceorientation', listen)
  })
}
