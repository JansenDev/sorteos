export interface Category {
  id: string
  name: string
  words: readonly string[]
}

/** Simples = una sola palabra; compuestas = dos o más («Oso polar», «Tom y Jerry»). */
export type WordKind = 'mixtas' | 'simples' | 'compuestas'

export const isCompound = (text: string): boolean => /[^\s-][\s-]+[^\s-]/.test(text)

export const ofKind = (list: readonly string[], kind: WordKind): string[] =>
  list.filter((w) => kind === 'mixtas' || isCompound(w) === (kind === 'compuestas'))

const words = (text: string): string[] => text.split(',').map((w) => w.trim()).filter(Boolean)

export const CATEGORIES: readonly Category[] = [
  {
    id: 'peliculas',
    name: '🎬 Películas y series',
    words: words(`Titanic, Shrek, Avatar, Tiburón, Coco, Gladiador, Barbie, Merlina, Rambo, Psicosis, Encanto, Valiente, Bambi, Dumbo, Moana, Hércules, Mulán, Godzilla, Parásitos, Intensamente, Zootopia, Vikingos, Narcos, Anastasia, Casablanca, Ratatouille, Rebelde, El rey león, Harry Potter, La casa de papel, El juego del calamar, Los Simpson, La guerra de las galaxias, El Padrino, Buscando a Nemo, Rápidos y furiosos, Piratas del Caribe, Parque Jurásico, King Kong, El exorcista, Mi pobre angelito, Volver al futuro, Forrest Gump, Los vengadores, El hombre araña, Juego de tronos, Betty la fea, El chavo del 8, Los Increíbles, Misión imposible, La bella y la bestia, El señor de los anillos, La era de hielo`),
  },
  {
    id: 'animales',
    name: '🐵 Animales',
    words: words(`Perro, Gato, Elefante, Jirafa, Canguro, Pingüino, Cocodrilo, Mono, León, Gallina, Pato, Vaca, Caballo, Serpiente, Tortuga, Rana, Tiburón, Delfín, Pulpo, Cangrejo, Águila, Búho, Loro, Murciélago, Koala, Perezoso, Llama, Cuy, Flamenco, Camello, Hipopótamo, Rinoceronte, Gorila, Araña, Mosquito, Abeja, Mariposa, Caracol, Hormiga, Conejo, Oso polar, Oso panda, Oso hormiguero, Pavo real, Perro salchicha, Gato montés, Caballito de mar, Estrella de mar, Ballena azul, Tiburón martillo, León marino, Pez globo, Pez payaso, Pez espada, Águila calva, Tigre de Bengala, Mono araña, Serpiente cascabel, Cangrejo ermitaño`),
  },
  {
    id: 'famosos',
    name: '⭐ Famosos',
    words: words(`Shakira, Madonna, Beyoncé, Rihanna, Maluma, Pelé, Neymar, Cantinflas, Thalía, Juanes, Chayanne, Adele, Eminem, Ronaldinho, Picasso, Mozart, Beethoven, Cleopatra, Napoleón, Rosalía, Zendaya, Gandhi, Lionel Messi, Cristiano Ronaldo, Bad Bunny, Karol G, Michael Jackson, Taylor Swift, Lady Gaga, Elvis Presley, Freddie Mercury, Luis Miguel, Juan Gabriel, Ricky Martin, Jennifer Lopez, Daddy Yankee, Will Smith, Tom Cruise, Leonardo DiCaprio, Brad Pitt, Angelina Jolie, Johnny Depp, Jackie Chan, Bruce Lee, Arnold Schwarzenegger, Salma Hayek, Pedro Pascal, Diego Maradona, Rafael Nadal, Usain Bolt, Albert Einstein, Frida Kahlo, Charles Chaplin`),
  },
  {
    id: 'personajes',
    name: '🦸 Personajes',
    words: words(`Goku, Pikachu, Mario, Sonic, Cenicienta, Blancanieves, Pinocho, Aladino, Elsa, Woody, Yoda, Drácula, Frankenstein, Tarzán, Zorro, Chucky, Popeye, Garfield, Rapunzel, Medusa, Hércules, Condorito, Mafalda, Mujer Maravilla, Hombre Araña, Bob Esponja, Patricio Estrella, Homero Simpson, Bart Simpson, Ratón Mickey, Pato Donald, Tom y Jerry, Pantera Rosa, La Sirenita, Peter Pan, Darth Vader, Sherlock Holmes, Robin Hood, Papá Noel, El Grinch, El Guasón, Capitán América, Caperucita Roja, Don Quijote, El Chapulín Colorado, El Gato con Botas, El Ratón Pérez`),
  },
  {
    id: 'comida',
    name: '🍕 Comida',
    words: words(`Pizza, Hamburguesa, Sushi, Tacos, Ceviche, Empanada, Arepa, Espagueti, Helado, Palomitas, Sandía, Piña, Plátano, Aguacate, Limón, Cebolla, Ajo, Chocolate, Churros, Ensalada, Parrillada, Tamales, Guacamole, Café, Mango, Coco, Uvas, Maíz, Chicle, Galletas, Panqueques, Langosta, Pollo a la brasa, Huevo frito, Pan con queso, Sopa de pollo, Torta de cumpleaños, Papas fritas, Perro caliente, Lomo saltado, Algodón de azúcar, Ají picante, Arroz con pollo, Arroz con leche, Jugo de naranja, Café con leche, Manzana acaramelada, Carne asada, Puré de papas, Helado de vainilla, Agua de coco`),
  },
  {
    id: 'profesiones',
    name: '👩‍🚒 Profesiones',
    words: words(`Bombero, Dentista, Policía, Cocinero, Astronauta, Peluquero, Fotógrafo, Mecánico, Payaso, Mago, Piloto, Azafata, Cirujano, Profesora, Juez, Pintor, Jardinero, Carpintero, Taxista, Mesero, Bailarina, Futbolista, Árbitro, Salvavidas, Pescador, Panadero, Periodista, Veterinario, Electricista, Plomero, Cartero, Detective, Torero, Barrendero, Programador, Arquitecto, Farmacéutico, Entrenador, Cantante de ópera, Guardia de seguridad, Chofer de bus, Paseador de perros, Director de orquesta, Domador de leones, Agente secreto, Profesor de yoga, Vendedor de helados, Maestro de ceremonias, Repartidor de pizza, Actor de telenovela, Conductor de tren, Modelo de pasarela, Médico forense, Árbitro de fútbol, Presidente del país, Profesor de baile`),
  },
  {
    id: 'acciones',
    name: '🏃 Acciones',
    words: words(`Planchar, Cocinar, Dormir, Roncar, Estornudar, Nadar, Escalar, Pescar, Barrer, Llorar, Bostezar, Maquillarse, Afeitarse, Ducharse, Reír, Correr, Gritar, Susurrar, Toser, Besar, Abrazar, Rezar, Tejer, Aplaudir, Peinarse, Manejar, Cepillarse los dientes, Tomarse una foto, Cambiar un pañal, Lavar los platos, Pasear al perro, Tocar guitarra, Tocar batería, Bailar salsa, Bailar reguetón, Saltar la soga, Hacer yoga, Levantar pesas, Pintar una pared, Buscar las llaves, Matar un mosquito, Abrir un regalo, Correr al bus, Pedir matrimonio, Caminar en tacones, Comer con palitos, Volar una cometa, Armar una carpa, Montar bicicleta, Regar las plantas, Inflar un globo`),
  },
  {
    id: 'objetos',
    name: '📦 Objetos',
    words: words(`Paraguas, Celular, Tijeras, Escoba, Martillo, Licuadora, Lavadora, Televisor, Reloj, Espejo, Almohada, Lentes, Mochila, Llaves, Vela, Cámara, Micrófono, Semáforo, Escalera, Ventilador, Audífonos, Patineta, Globo, Guitarra, Piano, Tambor, Linterna, Destornillador, Hamaca, Ascensor, Imán, Telescopio, Brújula, Candado, Tostadora, Refrigerador, Cortina, Secadora de pelo, Cepillo de dientes, Papel higiénico, Control remoto, Silla de ruedas, Máquina de coser, Tabla de planchar, Olla a presión, Reloj despertador, Bolsa de dormir, Tarjeta de crédito, Lentes de sol, Cinta adhesiva, Caja fuerte, Pasta de dientes, Globo terráqueo, Caña de pescar, Reloj de arena, Casco de moto`),
  },
  {
    id: 'lugares',
    name: '🌎 Lugares',
    words: words(`Playa, Hospital, Aeropuerto, Cine, Gimnasio, Escuela, Supermercado, Discoteca, Iglesia, Cárcel, Zoológico, Circo, Biblioteca, Banco, Estadio, Museo, Desierto, Selva, París, Roma, Egipto, Cancún, Tokio, Hotel, Cementerio, Peluquería, Granja, Submarino, Metro, Gasolinera, Volcán, Castillo, Montaña rusa, Polo Norte, Nueva York, Machu Picchu, Las Vegas, Río de Janeiro, Casa embrujada, Isla desierta, Barco pirata, La Luna, Parque de diversiones, Torre Eiffel, Muralla China, Estación de tren, Sala de espera, Salón de clases, Centro comercial, Baño público, Buenos Aires, Estación espacial`),
  },
  {
    id: 'deportes',
    name: '⚽ Deportes',
    words: words(`Fútbol, Básquet, Vóley, Tenis, Natación, Boxeo, Karate, Surf, Esquí, Ciclismo, Golf, Béisbol, Atletismo, Gimnasia, Patinaje, Escalada, Equitación, Esgrima, Judo, Sumo, Bádminton, Billar, Bolos, Ajedrez, Paracaidismo, Buceo, Remo, Maratón, Pádel, Automovilismo, Patinaje sobre hielo, Tiro con arco, Lucha libre, Salto de altura, Salto largo, Salto con garrocha, Lanzamiento de jabalina, Tenis de mesa, Nado sincronizado, Levantamiento de pesas, Carrera de relevos, Carrera de caballos, Fútbol americano, Fútbol de salón, Vóley playa, Ciclismo de montaña, Esquí acuático, Gimnasia rítmica, Carrera de autos, Artes marciales`),
  },
]
