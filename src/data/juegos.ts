const lines = (text: string): string[] => text.split('\n').map((l) => l.trim()).filter(Boolean)

/** Bomba: di algo de la categoría y pasa el celular. */
export const BOMB_TOPICS: readonly string[] = lines(`
  Cosas que hay en una cocina
  Cosas que llevas a la playa
  Países de América
  Países de Europa
  Capitales del mundo
  Animales con cuatro patas
  Animales que vuelan
  Animales del mar
  Frutas
  Verduras
  Postres
  Bebidas sin alcohol
  Marcas de autos
  Marcas de ropa
  Marcas de celulares o tecnología
  Equipos de fútbol
  Futbolistas
  Deportes con pelota
  Películas de terror
  Películas animadas
  Series de televisión
  Superhéroes
  Villanos famosos
  Cantantes mujeres
  Cantantes hombres
  Grupos de música
  Canciones de reguetón
  Instrumentos musicales
  Profesiones
  Partes del cuerpo
  Prendas de vestir
  Colores
  Nombres que empiezan con A
  Nombres que empiezan con J
  Nombres de perro
  Apodos comunes
  Palabras que empiezan con Z
  Palabras que riman con «amor»
  Palabras que riman con «ratón»
  Palabras de cinco letras
  Cosas redondas
  Cosas rojas
  Cosas frías
  Cosas que hacen ruido
  Cosas que huelen mal
  Cosas que caben en un bolsillo
  Cosas que se rompen fácil
  Cosas que hay en un baño
  Cosas que hay en un colegio
  Cosas que hay en un hospital
  Cosas que hay en una boda
  Cosas que hay en un cumpleaños
  Cosas que dices cuando llegas tarde
  Cosas que dice una mamá
  Cosas que haces antes de dormir
  Cosas que se pierden siempre
  Cosas que compras y no usas
  Excusas para no ir al trabajo
  Razones para terminar con alguien
  Lugares para una primera cita
  Lugares para esconderse
  Cosas que da miedo hacer
  Juegos de la infancia
  Dibujos animados
  Personajes de cuentos
  Ingredientes de una pizza
  Sabores de helado
  Comidas que se comen con la mano
  Comida que se vende en la calle
  Aplicaciones del celular
  Cosas que tienen ruedas
  Cosas de madera
  Medios de transporte
  Idiomas
  Insectos
  Flores y plantas
  Cosas que hay en el cielo
  Herramientas
  Regalos de cumpleaños
  Cosas que haces cuando se va la luz
`)

export interface Dilemma {
  a: string
  b: string
  /** Solo en «Atrevidas». */
  bold: boolean
}

const dilemmas = (bold: boolean, text: string): Dilemma[] =>
  lines(text).map((l) => {
    const [a, b] = l.split(' | ')
    return { a, b, bold }
  })

export const DILEMMAS: readonly Dilemma[] = [
  ...dilemmas(
    false,
    `Poder volar | Ser invisible
    Vivir sin música | Vivir sin películas ni series
    Viajar al pasado | Viajar al futuro
    Hablar con los animales | Hablar todos los idiomas
    No volver a comer pizza | No volver a comer chocolate
    Vivir siempre en verano | Vivir siempre en invierno
    Una semana sin celular | Una semana sin ducharte
    Llegar siempre 20 minutos tarde | Llegar siempre una hora antes
    Ser muy famoso | Ser muy rico sin que nadie lo sepa
    Leer la mente | Ver el futuro
    Vivir en la playa | Vivir en la montaña
    Tener hipo un año | Estornudar cada diez minutos toda la vida
    Perder las llaves cada día | Perder el celular cada mes
    Comer solo dulce | Comer solo salado
    Una casa enorme y lejos | Un cuarto pequeño en el centro
    Trabajar cuatro días con menos sueldo | Trabajar seis días con el doble
    No poder mentir | Creer todo lo que te digan
    Dormir solo cuatro horas y estar bien | Dormir doce horas y soñar increíble
    Pelear con un ganso del tamaño de un caballo | Pelear con cien caballos del tamaño de un ganso
    Cantar todo lo que dices | Bailar cada vez que caminas
    Tener manos en los pies | Tener pies en las manos
    Un chofer para siempre | Un cocinero para siempre
    Repetir el colegio | Repetir tu primer trabajo
    Conocer a tus tatarabuelos | Conocer a tus tataranietos
    Vivir sin internet | Vivir sin refrigeradora
    Ser el más gracioso del grupo | Ser el más inteligente del grupo
    Oler siempre a cebolla | Oler siempre a pescado
    Tener una pausa para el tiempo | Tener un botón para retroceder diez segundos
    Que tu mascota hable | Que tu mascota viva cien años
    Usar ropa mojada un día | Usar zapatos con arena una semana
    Viajar gratis en avión | Comer gratis en restaurantes
    Quedarte sin cejas | Quedarte sin uñas
    Un año en una isla solo | Un año sin estar solo ni un minuto
    Ganar un Óscar | Ganar un Mundial
    Tener memoria perfecta | Poder olvidar lo que quieras
    Ser actor de una película mala y famosa | Ser director de una buena que nadie vio
    Tomar solo agua para siempre | Comer sin sal para siempre
    Que se rían de tus chistes malos | Que nadie entienda los buenos
    Vivir en una casa embrujada gratis | Pagar el doble por una normal
    Llorar con cada comercial | No poder llorar nunca
    Explorar el espacio | Explorar el fondo del mar
    Tener siempre frío | Tener siempre calor
    Saber cuándo vas a morir | Saber cómo vas a morir
    Hablar siempre gritando | Hablar siempre susurrando
    Que sea siempre lunes con sueldo doble | Que sea siempre sábado con la mitad
    Una cena con tu ídolo | Una fiesta con todos tus amigos de la infancia
    Tener un clon que trabaje por ti | Tener un clon que haga la limpieza
    Subir cien pisos por la escalera | Quedarte una hora encerrado en el ascensor
    Tener el cabello verde un año | Raparte por completo hoy
    Encontrar el amor de tu vida | Encontrar un millón de dólares`,
  ),
  ...dilemmas(
    true,
    `Que tu mamá lea tus chats | Que tu jefe lea tus chats
    Volver con tu peor ex | Estar cinco años sin pareja
    Besar a alguien de este grupo | Mostrar tu historial de búsqueda
    Una pareja muy celosa | Una pareja que nunca te extraña
    Que tu ex sea tu jefe | Que tu ex sea tu vecino
    Contar tu peor cita | Contar tu peor beso
    Encontrarte a tu ex en pijama | Encontrarte a tu ex con su nueva pareja
    Una noche inolvidable y no verse más | Una amistad para siempre sin un beso
    Que publiquen tus fotos del colegio | Que publiquen tus audios de madrugada
    Descubrir una infidelidad | No enterarte nunca
    Amor sin pasión | Pasión sin amor
    Decir «te amo» primero | Esperar un año a que te lo digan
    Salir con alguien mucho mayor | Salir con alguien mucho menor, los dos adultos
    Que tu pareja sea amiga de su ex | Que tu pareja no te cuente que habla con su ex
    Una cita con alguien guapo y aburrido | Una cita con alguien feo y divertidísimo
    Escribirle ahora a tu ex | Dejar que el grupo revise tu galería
    Un beso delante de todos | Una confesión delante de todos
    No volver a dar un beso | No volver a dar un abrazo
    Que tus suegros vivan contigo | Vivir tú en casa de tus suegros
    Saber con cuántos ha estado tu pareja | Que tu pareja sepa con cuántos has estado
    Enamorarte de tu mejor amigo o amiga | Que se enamore de ti
    Quedarte sin citas un año | Tener una cita mala cada semana
    Olvidar el nombre de tu cita | Que tu cita olvide el tuyo
    Que lean en voz alta tu último chat | Que vean tu última foto borrada
    Casarte mañana | No casarte nunca`,
  ),
]

export interface CopasRule {
  rank: string
  name: string
  text: string
  /** Sigue valiendo hasta que salga otra carta igual. */
  stays?: boolean
}

/** Rey de copas: una regla por número. El rey se maneja aparte. */
export const COPAS: readonly CopasRule[] = [
  { rank: 'A', name: 'Todos', text: 'Todos {toman}.' },
  { rank: '2', name: 'Tú eliges', text: '{a}, elige a alguien: esa persona {toma}.' },
  { rank: '3', name: 'Para ti', text: '{a}, te toca: {tomas}.' },
  { rank: '4', name: 'Al piso', text: 'Todos toquen el piso. El último, {toma}.' },
  { rank: '5', name: 'Categoría', text: '{a}, di una categoría. Por turnos, cada quien nombra algo de ella. Quien falle, {toma}.' },
  { rank: '6', name: 'Yo nunca', text: '{a}, di algo que nunca hayas hecho. Quien sí lo haya hecho, {toma}.' },
  { rank: '7', name: 'Al cielo', text: 'Todos señalen al cielo. El último, {toma}.' },
  { rank: '8', name: 'Pareja', text: '{a}, elige una pareja: cuando a uno le toque, al otro también.', stays: true },
  { rank: '9', name: 'Rima', text: '{a}, di una palabra. Por turnos, todos dicen una que rime. Quien falle, {toma}.' },
  { rank: '10', name: 'Cuento', text: '{a}, empieza una historia con una palabra. Cada quien repite todo y agrega otra. Quien falle, {toma}.' },
  { rank: 'J', name: 'Regla nueva', text: '{a}, inventa una regla para todos. Quien la rompa, {toma}.', stays: true },
  { rank: 'Q', name: 'Reina de las preguntas', text: 'Quien le responda una pregunta a {a}, {toma}.', stays: true },
]

/** Entre los tres primeros reyes arman el castigo que cumple el cuarto. */
export const KINGS: readonly string[] = [
  '{a}, elige QUÉ hará quien saque el cuarto rey: cantar, bailar, imitar a alguien…',
  '{a}, elige CÓMO lo hará: con los ojos cerrados, como robot, sin reírse…',
  '{a}, elige CUÁNTO tiempo o DÓNDE lo hará.',
  '¡Cuarto rey! {a}, cumple el castigo que armaron los otros tres. Aquí termina el juego.',
]
