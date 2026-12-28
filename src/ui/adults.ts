import { showResult } from './dialog'
import { load, save } from '../lib/storage'

/** Pide confirmar una sola vez que todos son mayores de 18 antes de seguir. */
export function adultsOnly(detail: string, run: () => void): void {
  if (load('previa.adultos', false)) return run()
  showResult({
    emoji: '🔞',
    kicker: 'Antes de empezar',
    title: 'Solo para mayores de 18',
    detail,
    actions: [{ label: 'Volver' }, { label: 'Todos somos mayores de 18', primary: true, onClick: () => (save('previa.adultos', true), run()) }],
  })
}

export const DRINKS_NOTICE = 'Tomen con calma, coman algo y no manejen después. Cualquiera puede saltar una carta o jugar con agua.'
