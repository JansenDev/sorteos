/**
 * Cartas de La Previa.
 * {a} = a quien le toca, {b} y {c} = otros jugadores al azar.
 * {toma}, {tomas}, {toman} y {reparte} se escriben con la cantidad de la carta (tragos o puntos).
 */
import type { HelpId } from './ayudas'

export type Kind = 'reto' | 'duelo' | 'votacion' | 'nunca' | 'pregunta' | 'regla' | 'suerte' | 'agua'
export type Level = 1 | 2 | 3

export interface Card {
  kind: Kind
  text: string
  level: Level
  /** Tragos o puntos en juego. */
  n: 1 | 2 | 3
  /** Mínimo de jugadores. */
  min: number
  /** Solo reglas: cuántas rondas dura. */
  rounds?: number
  /** Material que la app le da a quien juega. */
  help?: HelpId
}

export const KINDS: Record<Kind, { name: string; emoji: string; color: string }> = {
  reto: { name: 'Reto', emoji: '🔥', color: '#ff4d6d' },
  duelo: { name: 'Duelo', emoji: '⚔️', color: '#4361ee' },
  votacion: { name: 'Votación', emoji: '👉', color: '#ffc233' },
  nunca: { name: 'Yo nunca', emoji: '🙈', color: '#7b2cbf' },
  pregunta: { name: 'Pregunta', emoji: '💬', color: '#06d6a0' },
  regla: { name: 'Regla nueva', emoji: '📜', color: '#ff8c42' },
  suerte: { name: 'Suerte', emoji: '🍀', color: '#4cc9f0' },
  agua: { name: 'Pausa', emoji: '💧', color: '#4cc9f0' },
}

const cards = (kind: Kind, level: Level, n: 1 | 2 | 3, texts: (string | [string, HelpId])[], rounds?: number): Card[] =>
  texts.map((t) => (typeof t === 'string' ? ([t] as const) : t)).map(([text, help]) => ({
    kind,
    level,
    n,
    rounds,
    help,
    text,
    min: kind === 'votacion' || text.includes('{c}') ? 3 : 2,
  }))

const nunca = (level: Level, n: 1 | 2 | 3, texts: string[]): Card[] =>
  cards('nunca', level, n, texts.map((t) => `Yo nunca ${t}. Quien sí lo haya hecho, {toma}.`))

const vota = (level: Level, n: 1 | 2 | 3, texts: string[]): Card[] =>
  cards('votacion', level, n, texts.map((t) => `A la cuenta de tres, señalen a quien ${t}. Quien reciba más votos, {toma}.`))

export const WATER: Card = {
  kind: 'agua',
  level: 1,
  n: 1,
  min: 2,
  text: 'Pausa de agua: todos beben un vaso de agua antes de seguir.',
}

export const CARDS: readonly Card[] = [
  // Tranquilo
  ...cards('reto', 1, 1, [
    '{a}, imita a {b} hasta que alguien adivine quién es. Si nadie adivina, {tomas}.',
    ['{a}, cuenta un chiste. Si nadie se ríe, {tomas}.', 'chistes'],
    ['{a}, di un trabalenguas tres veces seguidas. Si te trabas, {tomas}.', 'trabalenguas'],
    ['{a}, canta el coro de una canción que elija {b}, o {tomas}.', 'canciones'],
    '{a}, baila 15 segundos sin música, o {tomas}.',
    '{a}, haz la mejor pose de modelo y quédate así hasta la siguiente carta. Si te mueves, {tomas}.',
    ['{a}, nombra 5 países con la letra C en 10 segundos. Si no llegas, {tomas}.', 'paisesC'],
    ['{a}, haz un sonido de animal. Si {b} no lo adivina, {tomas}.', 'animales'],
    ['{a}, di el abecedario al revés desde la J. Si te equivocas, {tomas}.', 'abecedario'],
    '{a}, mantente en un pie 20 segundos con los ojos cerrados, o {tomas}.',
  ]),
  ...cards('duelo', 1, 1, [
    '{a} contra {b}: piedra, papel o tijera al mejor de tres. Quien pierda, {toma}.',
    '{a} contra {b}: mírense a los ojos. Quien se ría primero, {toma}.',
    '{a} contra {b}: digan marcas de autos por turnos. Quien se quede en blanco, {toma}.',
    '{a} contra {b}: pulseada de pulgares. Quien pierda, {toma}.',
    '{a} contra {b}: digan frutas por turnos sin repetir. Quien falle, {toma}.',
    '{a} contra {b}: aguanten la respiración. Quien respire primero, {toma}.',
  ]),
  ...vota(1, 1, [
    'siempre llega tarde',
    'se quedaría dormido primero en una fiesta',
    'sobreviviría menos en una isla desierta',
    'tarda más en contestar los mensajes',
    'cocina peor',
    'sería mejor presidente',
    'llora más con las películas',
  ]),
  ...nunca(1, 1, [
    'me he quedado dormido en el trabajo o en clase',
    'he fingido estar enfermo para faltar',
    'he saludado a alguien que no me saludaba a mí',
    'he olvidado el cumpleaños de un amigo',
    'he mandado un mensaje a la persona equivocada',
    'he roto algo y le he echado la culpa a otro',
    'he visto una serie entera en un fin de semana',
    'he comido algo que se cayó al piso',
  ]),
  ...cards('pregunta', 1, 1, [
    '{a}, ¿cuál es tu momento más vergonzoso? Responde o {tomas}.',
    '{a}, ¿qué fue lo primero que pensaste al conocer a {b}? Responde o {tomas}.',
    '{a}, ¿cuál es tu talento más inútil? Demuéstralo o {tomas}.',
    '{a}, ¿qué canción te avergüenza que te guste? Responde o {tomas}.',
    '{a}, ¿cuál es el color favorito de {b}? Si fallas, {tomas}.',
    '{a}, ¿en qué mes cumple años {b}? Si fallas, {tomas}.',
  ]),
  ...cards('regla', 1, 1, [
    'Nadie puede decir la palabra «no». Quien la diga, {toma}.',
    'Prohibido decir nombres propios. Quien diga uno, {toma}.',
    'Prohibido señalar con el dedo. Quien señale, {toma}.',
    '{a} es el maestro del pulgar: cuando ponga el pulgar en la mesa, todos lo imitan. El último, {toma}.',
    '{a} habla como robot. Cada vez que lo olvide, {toma}.',
  ], 2),
  ...cards('suerte', 1, 1, [
    'Todos los que lleven algo negro, {toman}.',
    'Quien tenga menos batería en el celular, {toma}.',
    '{a}, hoy tienes suerte: {reparte} entre quien quieras.',
    'La persona más alta y la más baja, {toman}.',
    'Quien haya llegado último a la reunión, {toma}.',
  ]),

  // Fiesta
  ...cards('reto', 2, 2, [
    '{a}, deja que {b} te peine como quiera y quédate así el resto del juego, o {tomas}.',
    '{a}, manda un audio cantando «Feliz cumpleaños» a tu último chat, o {tomas}.',
    '{a}, baila con {b} una canción lenta durante 20 segundos. Si alguno se niega, {toma}.',
    ['{a}, haz un comercial de 20 segundos para vender un objeto que elija {b}, o {tomas}.', 'objetos'],
    '{a}, muestra la última foto de tu galería, o {tomas}.',
    '{a}, actúa como el novio o la novia celosa de {b} por un minuto, o {tomas}.',
    ['{a}, haz una declaración de amor a un mueble, o {tomas}.', 'muebles'],
    '{a}, narra lo que hace el grupo como partido de fútbol por 30 segundos, o {tomas}.',
  ]),
  ...cards('duelo', 2, 2, [
    '{a} contra {b}: batalla de baile de 20 segundos. El grupo elige; quien pierda, {toma}.',
    ['{a} contra {b}: batalla de rap de dos versos cada uno. Quien pierda, {toma}.', 'rap'],
    ['{a} contra {b}: insúltense con palabras inventadas. Quien se ría primero, {toma}.', 'insultos'],
    '{a}, {b} y {c}: digan títulos de reguetón por turnos. Quien falle, {toma}.',
    '{a} contra {b}: el primero en traer algo rojo gana. El otro, {toma}.',
  ]),
  ...vota(2, 2, [
    'volvería con su ex',
    'sería capaz de irse sin pagar',
    'ha hecho el ridículo más grande en una fiesta',
    'gasta más plata en tonterías',
    'mentiría mejor en un interrogatorio',
    'terminaría en la cárcel por accidente',
  ]),
  ...nunca(2, 2, [
    'he revisado el celular de otra persona',
    'he escrito a mi ex de madrugada',
    'me he escapado de casa para ir a una fiesta',
    'he fingido que me gustó un regalo horrible',
    'me he colado en una fiesta',
    'he espiado el perfil de alguien hasta sus fotos más antiguas',
    'me han botado de un lugar',
  ]),
  ...cards('pregunta', 2, 2, [
    '{a}, ¿cuál es la peor mentira que has dicho a tus padres? Responde o {tomas}.',
    '{a}, ¿a quién de aquí llamarías si te detiene la policía? Responde o {tomas}.',
    '{a}, ¿cuál fue tu peor cita? Cuéntala o {tomas}.',
    '{a}, di algo que {b} haga y te desespere, o {tomas}.',
    '{a}, lee en voz alta el último mensaje que enviaste, o {tomas}.',
  ]),
  ...cards('regla', 2, 2, [
    '{a} y {b} están unidos: cuando a uno le toque, al otro también. Si lo olvidan, los dos {toman}.',
    'Todos hablan de usted. Quien tutee a alguien, {toma}.',
    '{a} es la persona de las preguntas: quien le responda una pregunta, {toma}.',
    'Prohibido tocar el celular, salvo para pasar la carta. Quien lo toque, {toma}.',
  ], 2),
  ...cards('suerte', 2, 2, [
    'Todos los solteros, {toman}.',
    '{a}, {reparte} entre quienes te deban plata o un favor.',
    'Quien esté a la izquierda de {a}, {toma}.',
    'Quien tenga más conversaciones sin leer, {toma}.',
  ]),

  // Picante
  ...cards('reto', 3, 2, [
    ['{a}, susurra al oído de {b} tu mejor frase para coquetear, o {tomas}.', 'piropos'],
    '{a}, muestra la última persona que buscaste en redes, o {tomas}.',
    '{a}, da un beso en la mejilla a {b} si está de acuerdo, o {tomas}.',
    ['{a}, coquetea con {b} durante 30 segundos sin reírte, o {tomas}.', 'piropos'],
    '{a}, haz tu baile más sensual por 15 segundos, o {tomas}.',
    '{a}, escribe «te extraño» a alguien que elija {b}, o {tomas}.',
  ]),
  ...cards('duelo', 3, 2, [
    '{a} contra {b}: mírense a los ojos a 10 centímetros. Quien aparte la mirada, {toma}.',
    ['{a} contra {b}: digan piropos por turnos. Quien se quede sin ideas, {toma}.', 'piropos'],
  ]),
  ...vota(3, 2, [
    'besa mejor',
    'tiene más secretos',
    'ha roto más corazones',
    'se enamora más rápido',
    'manda los mensajes más atrevidos',
  ]),
  ...nunca(3, 2, [
    'he besado a dos personas en la misma noche',
    'me ha gustado la pareja de un amigo',
    'he tenido algo con alguien de este grupo',
    'he mandado una foto atrevida',
    'he besado a alguien sin saber su nombre',
    'he tenido un amor de una sola noche',
    'he salido con dos personas a la vez',
  ]),
  ...cards('pregunta', 3, 3, [
    '{a}, ¿a quién de aquí besarías? Responde o {tomas}.',
    '{a}, ¿cuál es el lugar más raro donde te has besado con alguien? Responde o {tomas}.',
    '{a}, ¿qué es lo más atractivo de {b}? Responde o {tomas}.',
    '{a}, ¿qué es lo primero que miras cuando te gusta alguien? Responde o {tomas}.',
    '{a}, ¿con qué famoso serías infiel? Responde o {tomas}.',
  ]),
  ...cards('regla', 3, 2, [
    '{a} y {b} se tratan de «mi amor». Cada vez que lo olviden, {toman}.',
    'Cada vez que alguien diga el nombre de {a}, debe lanzarle un piropo o {toma}.',
  ], 2),
  ...cards('suerte', 3, 2, [
    'Quienes hayan escrito a su ex este mes, {toman}.',
    'Quien haya besado a alguien más recientemente, {reparte}.',
  ]),
]

export const FINAL_DARES: readonly string[] = [
  'Baila una canción entera elegida por el grupo.',
  'Canta un coro completo como si fuera ópera.',
  'Haz 15 sentadillas mientras el grupo cuenta.',
  'Sirve los bocaditos y las bebidas por el resto de la reunión.',
  'Imita a cada persona del grupo.',
  'Da un discurso de agradecimiento de un minuto, como en los Óscar.',
]
