/** Listas de la ruleta de Retos solo para mayores de 18. */
export interface AdultPack {
  name: string
  items: readonly string[]
}

/** Juegos completos para el grupo: el nombre sale en la ruleta y la explicación en el resultado. */
export const ADULT_GAMES: Record<string, string> = {
  'Yo nunca, picante': 'Por turnos, digan algo atrevido que nunca han hecho: «Yo nunca he…». Quien sí lo hizo toma un trago o suma un punto. Den una vuelta completa.',
  'La botella': 'Giren una botella en el centro. Quien giró y la persona señalada eligen juntos: beso, abrazo o cumplido. Si alguno no quiere, se gira otra vez.',
  'Beso, cita o paso': 'Digan tres famosos a quien le tocó. Debe elegir a quién besaría, con quién tendría una cita y a quién dejaría pasar, y explicar por qué.',
  'Dos verdades y una mentira': 'Quien juega cuenta tres historias atrevidas sobre su vida amorosa: dos verdaderas y una falsa. Quien no descubra la mentira paga.',
  'Pasa el hielo': 'En círculo, pasen un cubo de hielo de mano en mano. A quien se le caiga o se le derrita del todo cumple el reto que elija el grupo.',
  'Pasa la carta': 'Pasen una carta de boca en boca, sostenida solo con el aire. Si se cae, los dos que la tenían pagan. Quien no quiera participar hace de juez.',
  'Adivina quién me toca': 'Quien juega se venda los ojos. Tres voluntarios le dan la mano, uno por uno, y debe adivinar quién es quién. Cada error se paga.',
  'Strip piedra, papel o tijera': 'Dos voluntarios juegan al mejor de tres. Quien pierde se quita un accesorio o una prenda; zapatos, medias y reloj también valen. Cada quien decide hasta dónde.',
  'Quién es más probable': 'Alguien dice «¿Quién es más probable que…?» con algo atrevido. A la cuenta de tres todos señalan. La persona más señalada paga. Jueguen cinco preguntas.',
  'Confesión anónima': 'Cada quien escribe una confesión en un papel, sin nombre. Mézclenlos, léanlos en voz alta y adivinen de quién es cada una. Nadie está obligado a decir la verdad.',
  'Miradas sin reír': 'Dos voluntarios se miran a los ojos, muy cerca, durante 30 segundos. Quien se ría o aparte la mirada primero paga.',
  'La palabra prohibida': 'Elijan una palabra atrevida. Desde ahora y por 10 minutos, quien logre que otro la diga le pone un reto.',
}

export const ADULT_PACKS: AdultPack[] = [
  { name: '🎲 Juegos +18', items: Object.keys(ADULT_GAMES) },
  {
    name: '🌶️ Retos +18',
    items: [
      'Baila sensual 20 segundos',
      'Susurra algo atrevido a alguien',
      'Da un masaje de hombros de 30 segundos',
      'Quítate una prenda o un accesorio',
      'Haz tu mejor cara de seducción',
      'Beso en la mejilla a quien acepte',
      'Muerde una fruta de forma sensual',
      'Di un piropo muy subido de tono',
      'Lee un mensaje con voz sexy',
      'Baila pegado con quien acepte',
      'Camina como en pasarela de lencería',
      'Describe tu beso ideal',
      'Actúa una escena de novela pasional',
      'Coquetea con una silla 20 segundos',
      'Te salvas 🍀',
      'Elige quién hace un reto',
    ],
  },
  {
    name: '😈 Verdades +18',
    items: [
      '¿Tu fantasía más confesable?',
      '¿Dónde fue tu beso más atrevido?',
      '¿A quién del grupo besarías?',
      '¿Qué es lo que más te prende?',
      '¿El lugar más raro donde lo hiciste?',
      '¿Tu peor experiencia en la cama?',
      '¿Has mandado fotos atrevidas?',
      '¿Luz prendida o apagada?',
      '¿Has tenido algo con un ex de un amigo?',
      '¿Cuánto fue lo máximo sin nada de nada?',
      '¿Qué parte del cuerpo miras primero?',
      '¿Alguna vez los descubrieron?',
      '¿Has fingido alguna vez?',
      '¿Tu mayor locura por deseo?',
      '¿Primera cita: beso o algo más?',
      '¿Qué te apaga al instante?',
    ],
  },
  {
    name: '💋 En pareja +18',
    items: [
      'Beso de 10 segundos',
      'Masaje de espalda de 60 segundos',
      'Besa su cuello',
      'Dile al oído qué quieres hacer hoy',
      'Quítale una prenda',
      'Baile privado de 30 segundos',
      'Beso con los ojos vendados',
      'Cuéntale una fantasía',
      'Tu pareja elige dónde la besas',
      'Acaricia sin usar las manos',
      'Recuerden su mejor noche juntos',
      'Pasa un hielo por su espalda',
      'Mírense 30 segundos sin hablar',
      'Tu pareja manda por 5 minutos',
      'Beso donde tú elijas',
      'Planeen una noche especial',
    ],
  },
  {
    name: '🍻 Castigos con tragos +18',
    items: [
      'Toma 1 trago',
      'Toma 2 tragos',
      'Reparte 2 tragos',
      'Brinda con quien elijas',
      'Toman todos menos tú',
      'Toma sin usar las manos',
      'Toma quien esté a tu derecha',
      'Confiesa algo o toma 2',
      'Elige pareja de tragos por una ronda',
      'Toma un vaso de agua 💧',
      'Toman los solteros',
      'Toman los que tienen pareja',
      'Te salvas 🍀',
    ],
  },
]

const ITEMS = new Set(ADULT_PACKS.flatMap((p) => p.items))
/** Lo que está también en listas para todos no cuenta como +18. */
const SHARED = new Set(['Te salvas 🍀', 'Elige quién hace un reto'])

export const isAdultItem = (item: string): boolean => ITEMS.has(item) && !SHARED.has(item)
