/** Material para las cartas y retos que piden inventar o saber algo en el momento. */
export interface Help {
  title: string
  items: readonly string[]
  /** Se muestra tapado, con este texto en el botón para verlo. */
  cover?: string
}

export type HelpId =
  | 'trabalenguas' | 'chistes' | 'canciones' | 'animales' | 'acentos' | 'objetos'
  | 'muebles' | 'rap' | 'insultos' | 'piropos' | 'paisesC' | 'abecedario'

export const HELPS: Record<HelpId, Help> = {
  trabalenguas: {
    title: '👅 Tu trabalenguas',
    items: [
      'Tres tristes tigres tragaban trigo en un trigal.',
      'Pablito clavó un clavito. ¿Qué clavito clavó Pablito?',
      'El cielo está enladrillado. ¿Quién lo desenladrillará? El desenladrillador que lo desenladrille, buen desenladrillador será.',
      'Pepe Pecas pica papas con un pico. Con un pico pica papas Pepe Pecas.',
      'Cuando cuentes cuentos, cuenta cuántos cuentos cuentas.',
      'Erre con erre, guitarra; erre con erre, barril. Rápido ruedan las ruedas del ferrocarril.',
      'Como poco coco como, poco coco compro.',
      'Parra tenía una perra y Guerra tenía una parra. La perra de Parra subió a la parra de Guerra.',
      'El perro de San Roque no tiene rabo, porque Ramón Ramírez se lo ha cortado.',
      'Si Pancha plancha con cuatro planchas, ¿con cuántas planchas Pancha plancha?',
      'Me han dicho que has dicho un dicho, un dicho que he dicho yo.',
      'El amor es una locura que solo el cura lo cura, pero el cura que lo cura comete una gran locura.',
    ],
  },
  chistes: {
    title: '😂 Un chiste para contar',
    items: [
      '—¿Qué le dice un pez a otro? —Nada.',
      '—¿Qué hace una abeja en el gimnasio? —¡Zum-ba!',
      '—¿Cuál es el colmo de un electricista? —Que su hijo no le siga la corriente.',
      '—Doctor, tengo un hueso afuera. —Pues hágalo pasar.',
      '—¿Qué le dijo un techo a otro techo? —Techo de menos.',
      '—¿Por qué el libro de matemáticas está triste? —Porque tiene muchos problemas.',
      '—¿Cómo se despiden los químicos? —Ácido un placer.',
      '—¿Qué le dice una pared a la otra? —Nos vemos en la esquina.',
      '—¿Cuál es el animal más antiguo? —La cebra, porque está en blanco y negro.',
      '—¿Qué le dijo el cero al ocho? —Bonito cinturón.',
      '—¿Cuál es el colmo de un jardinero? —Que su novia se llame Rosa y lo deje plantado.',
      '—Camarero, hay una mosca en mi sopa. —Tranquilo, la araña del pan se encarga.',
    ],
  },
  canciones: {
    title: '🎤 Una canción, si no se les ocurre',
    items: [
      'Despacito — Luis Fonsi', 'La bicicleta — Carlos Vives y Shakira', 'Vivir mi vida — Marc Anthony', 'Bailando — Enrique Iglesias',
      'Livin’ la vida loca — Ricky Martin', 'Gasolina — Daddy Yankee', 'La camisa negra — Juanes', 'Oye mi amor — Maná',
      'Ojos así — Shakira', 'Suavemente — Elvis Crespo', 'El rey — José Alfredo Jiménez', 'Amor prohibido — Selena',
      'Obsesión — Aventura', 'De música ligera — Soda Stereo', 'La vida es un carnaval — Celia Cruz', 'Provenza — Karol G',
      'Querida — Juan Gabriel', 'Tití me preguntó — Bad Bunny',
    ],
  },
  animales: {
    title: '🐾 Tu animal',
    cover: '👀 Ver en secreto',
    items: ['Gallo', 'Vaca', 'Mono', 'Oveja', 'Pato', 'León', 'Elefante', 'Cerdo', 'Lobo', 'Caballo', 'Rana', 'Búho', 'Serpiente', 'Burro', 'Mosquito', 'Pavo', 'Foca', 'Gato enojado'],
  },
  acentos: {
    title: '🗣️ Tu acento',
    items: ['Argentino', 'Mexicano', 'Español', 'Colombiano', 'Chileno', 'Cubano', 'Francés', 'Italiano', 'Ruso', 'Gringo hablando español'],
  },
  objetos: {
    title: '📦 Un objeto, si no se les ocurre',
    items: ['Una media sin pareja', 'Un tenedor', 'Papel higiénico', 'Una chancla', 'Una bolsa vacía', 'Un control remoto', 'Una cuchara de palo', 'Un paraguas roto', 'Una almohada', 'Un cargador que no carga'],
  },
  muebles: {
    title: '💘 Empieza así',
    items: [
      'Querido sofá, nadie me ha sostenido como tú…',
      'Mesa mía, contigo siempre he tenido los pies en la tierra…',
      'Refrigeradora, cada madrugada vuelvo a ti porque…',
      'Silla, desde que te vi supe que lo nuestro tenía respaldo…',
      'Cama de mi vida, cada mañana me cuesta dejarte…',
    ],
  },
  rap: {
    title: '🎙️ Tema y primer verso',
    items: [
      'La comida: «Llegué a esta fiesta con hambre de campeón…»',
      'El celular: «Tu batería está baja igual que tu nivel…»',
      'La ropa: «Con esa camisa no vas a ganar…»',
      'El trabajo: «El lunes me persigue, pero yo corro más…»',
      'El baile: «Te mueves como silla, no tienes sabor…»',
      'Las mascotas: «Hasta mi gato rima mejor que tú…»',
    ],
  },
  insultos: {
    title: '🤬 Para arrancar',
    items: ['¡Zampabollo cuántico!', '¡Cara de trompoflauta!', '¡Pelagatos con wifi!', '¡Merluzo desenchufado!', '¡Chancletudo intergaláctico!', '¡Sopa de calcetín!'],
  },
  piropos: {
    title: '😏 Una frase, por si te quedas en blanco',
    items: [
      '¿Crees en el amor a primera vista o vuelvo a pasar?',
      'Si la belleza fuera delito, ya estarías en la cárcel.',
      '¿Tienes un mapa? Me perdí en tus ojos.',
      'No soy fotógrafo, pero ya nos imagino juntos.',
      '¿Eres wifi? Porque siento la conexión.',
      'Llevas todo el día dando vueltas en mi cabeza, ¿no te cansas?',
      'Quisiera ser tu café, para quitarte el sueño.',
      'Se me olvidó tu número… ah, no, es que nunca me lo diste.',
    ],
  },
  paisesC: {
    title: '✅ Respuestas válidas',
    cover: '🔎 Ver respuestas',
    items: ['Cabo Verde, Camboya, Camerún, Canadá, Catar, Chad, Chile, China, Chipre, Colombia, Comoras, Corea del Norte, Corea del Sur, Costa de Marfil, Costa Rica, Croacia, Cuba.'],
  },
  abecedario: { title: '✅ Respuesta', cover: '🔎 Ver respuesta', items: ['J, I, H, G, F, E, D, C, B, A'] },
}

/** Qué ayuda le sirve a un reto escrito a mano o de la ruleta. */
export function helpFor(text: string): HelpId | null {
  const rules: [RegExp, HelpId][] = [
    [/trabalenguas/i, 'trabalenguas'],
    [/chiste/i, 'chistes'],
    [/imita a un animal|(sonido|ruido) de (un )?animal/i, 'animales'],
    [/\b(canta|cantar|cantando)\b/i, 'canciones'],
    [/con acento/i, 'acentos'],
    [/piropo/i, 'piropos'],
  ]
  return rules.find(([re]) => re.test(text))?.[1] ?? null
}
