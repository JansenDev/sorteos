import type { Tool } from './types'
import { mountWheelTool } from './wheelTool'

export const ruleta: Tool = {
  id: 'ruleta',
  name: 'Ruleta',
  emoji: '🎡',
  title: 'Ruleta de nombres',
  description: 'Escribe nombres, premios o lo que quieras, uno por línea, y gira: sale uno al azar.',
  mount: (root, params) =>
    mountWheelTool(root, params, {
      route: 'ruleta',
      letters: true,
      defaults: ['Ana', 'Luis', 'María', 'Carlos', 'Sofía', 'Diego', 'Valeria', 'Jorge'],
      label: 'Nombres u opciones',
      placeholder: 'Ana\nLuis\nMaría\n…',
      noun: ['opción', 'opciones'],
      kicker: '¡Salió!',
      emoji: '🎉',
      button: '🎡 Girar la ruleta',
      removeLabel: 'Quitar de la ruleta',
      autoRemoveLabel: 'Quitar de la ruleta lo que salga',
    }),
}
