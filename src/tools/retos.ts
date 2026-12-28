import { helpFor } from '../data/ayudas'
import { ADULT_GAMES, ADULT_PACKS, isAdultItem } from '../data/retosAdultos'
import type { Tool } from './types'
import { mountWheelTool, type Pack } from './wheelTool'

const PACKS: Pack[] = [
  {
    name: '🎉 Retos de fiesta',
    items: [
      'Baila 15 segundos sin música',
      'Imita a alguien del grupo',
      'Canta el coro de una canción',
      'Habla como robot una ronda',
      'Cuenta tu chiste más malo',
      'Haz 10 sentadillas',
      'Di un trabalenguas 3 veces',
      'Tu mejor pose de modelo',
      'Habla con acento una ronda',
      'Imita a un animal',
      'Te salvas 🍀',
      'Elige quién hace un reto',
    ],
  },
  {
    name: '🍋 Castigos',
    items: [
      'Come un limón con sal',
      'Habla en tercera persona',
      'Sin celular 10 minutos',
      'Sirve las bebidas una ronda',
      'Tu momento más vergonzoso',
      'Haz 15 abdominales',
      'Canta como ópera 20 segundos',
      'No te rías por un minuto',
      'Deja que te peinen',
      'Te salvas 🍀',
    ],
  },
  {
    name: '💬 Para conocerse',
    items: [
      '¿Tu comida favorita?',
      '¿Tu peor cita?',
      '¿Qué superpoder elegirías?',
      '¿Tu canción de la ducha?',
      '¿Tu mayor miedo?',
      '¿Tu viaje soñado?',
      '¿Tu talento oculto?',
      '¿Tu primer celular?',
      '¿Qué harías con un millón?',
      '¿Tu serie favorita?',
    ],
  },
  {
    name: '🤫 Verdad o reto',
    items: [
      '🤫 ¿Tu crush de la infancia?',
      '🔥 Manda un audio cantando',
      '🤫 ¿Tu última mentira?',
      '🔥 Imita a tu profe o jefe',
      '🤫 ¿La app que más usas?',
      '🔥 Baila tu canción favorita',
      '🤫 ¿Tu apodo más raro?',
      '🔥 Pon el estado que elija el grupo',
      '🤫 ¿A quién llamarías a las 3 a. m.?',
      '🔥 Habla sin decir «sí» ni «no»',
    ],
  },
]

export const retos: Tool = {
  id: 'retos',
  name: 'Retos',
  emoji: '🔥',
  title: 'Ruleta de retos',
  description: 'Gira y cumple lo que salga. Elige una lista lista para jugar o escribe tus propios retos.',
  mount: (root, params) =>
    mountWheelTool(root, params, {
      route: 'retos',
      defaults: PACKS[0].items,
      label: 'Retos o preguntas',
      placeholder: 'Un reto por línea\nBaila 15 segundos\nCuenta un chiste\n…',
      noun: ['reto', 'retos'],
      kicker: '¡Tu reto!',
      emoji: '🔥',
      button: '🔥 Girar',
      removeLabel: 'Quitar este reto',
      autoRemoveLabel: 'Que no se repitan los retos',
      packs: PACKS,
      adultPacks: ADULT_PACKS,
      isAdult: isAdultItem,
      explain: (item) => ADULT_GAMES[item] ?? null,
      players: true,
      helpFor,
    }),
}
