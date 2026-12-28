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
    words: words(`Titanic, Shrek, Avatar, Tiburón, Coco, Gladiador, Barbie, Merlina, Rambo, Psicosis, Encanto, Valiente, Bambi, Dumbo, Moana, Hércules, Mulán, Godzilla, Parásitos, Intensamente, Zootopia, Vikingos, Narcos, Anastasia, Casablanca, Ratatouille, Rebelde, El rey león, Harry Potter, La casa de papel, El juego del calamar, Los Simpson, La guerra de las galaxias, El Padrino, Buscando a Nemo, Rápidos y furiosos, Piratas del Caribe, Parque Jurásico, King Kong, El exorcista, Mi pobre angelito, Volver al futuro, Forrest Gump, Los vengadores, El hombre araña, Juego de tronos, Betty la fea, El chavo del 8, Los Increíbles, Misión imposible, La bella y la bestia, El señor de los anillos, La era de hielo, Pocahontas, Maléfica, Cruella, Jumanji, Troya, Anaconda, Gravedad, Origen, Hechizada, Rapunzel, Enredados, Chernóbil, Dinastía, El libro de la selva, La sirenita, Blancanieves y los siete enanitos, Alicia en el país de las maravillas, Charlie y la fábrica de chocolate, El planeta de los simios, El silencio de los inocentes, La máscara, El diario de Ana Frank, Pasión de gavilanes, El Conde de Montecristo, La monja, El resplandor, Los juegos del hambre, El gran pez, Karate Kid, Cincuenta sombras de Grey, La familia Addams, El cuervo, Dragón rojo`),
  },
  {
    id: 'animales',
    name: '🐵 Animales',
    words: words(`Perro, Gato, Elefante, Jirafa, Canguro, Pingüino, Cocodrilo, Mono, León, Gallina, Pato, Vaca, Caballo, Serpiente, Tortuga, Rana, Tiburón, Delfín, Pulpo, Cangrejo, Águila, Búho, Loro, Murciélago, Koala, Perezoso, Llama, Cuy, Flamenco, Camello, Hipopótamo, Rinoceronte, Gorila, Araña, Mosquito, Abeja, Mariposa, Caracol, Hormiga, Conejo, Oso polar, Oso panda, Oso hormiguero, Pavo real, Perro salchicha, Gato montés, Caballito de mar, Estrella de mar, Ballena azul, Tiburón martillo, León marino, Pez globo, Pez payaso, Pez espada, Águila calva, Tigre de Bengala, Mono araña, Serpiente cascabel, Cangrejo ermitaño, Lobo, Zorro, Oveja, Cabra, Cerdo, Burro, Toro, Pavo, Gallo, Cisne, Halcón, Cóndor, Avestruz, Colibrí, Paloma, Foca, Morsa, Medusa, Langosta, Ballena, Iguana, Camaleón, Lagartija, Escorpión, Grillo, Mosca, Cucaracha, Luciérnaga, Ardilla, Mapache, Castor, Erizo, Hámster, Venado, Alpaca, Puma, Jaguar, Oso de anteojos, Gallito de las rocas, Dragón de Komodo, Mantis religiosa, Tortuga marina, Zorro del desierto, Pastor alemán, Pez dorado, Rana venenosa, Araña viuda negra`),
  },
  {
    id: 'famosos',
    name: '⭐ Famosos',
    words: words(`Shakira, Madonna, Beyoncé, Rihanna, Maluma, Pelé, Neymar, Cantinflas, Thalía, Juanes, Chayanne, Adele, Eminem, Ronaldinho, Picasso, Mozart, Beethoven, Cleopatra, Napoleón, Rosalía, Zendaya, Gandhi, Lionel Messi, Cristiano Ronaldo, Bad Bunny, Karol G, Michael Jackson, Taylor Swift, Lady Gaga, Elvis Presley, Freddie Mercury, Luis Miguel, Juan Gabriel, Ricky Martin, Jennifer Lopez, Daddy Yankee, Will Smith, Tom Cruise, Leonardo DiCaprio, Brad Pitt, Angelina Jolie, Johnny Depp, Jackie Chan, Bruce Lee, Arnold Schwarzenegger, Salma Hayek, Pedro Pascal, Diego Maradona, Rafael Nadal, Usain Bolt, Albert Einstein, Frida Kahlo, Charles Chaplin, Selena, Sócrates, Galileo, Platón, Aristóteles, Ronaldo, Kaká, Zidane, Vincent van Gogh, Marc Anthony, Enrique Iglesias, Julio Iglesias, Celia Cruz, Romeo Santos, Carlos Vives, Gabriel García Márquez, Mario Vargas Llosa, Isaac Newton, Simón Bolívar, Cristóbal Colón, Marilyn Monroe, Bob Marley, John Lennon, Bruno Mars, Kylian Mbappé, Roger Federer, Mike Tyson, Lewis Hamilton, Reina Isabel, Papa Francisco, Nelson Mandela, Marie Curie, Leonardo da Vinci, Robert De Niro, Morgan Freeman, Penélope Cruz, Antonio Banderas, Eugenio Derbez, Sofía Vergara`),
  },
  {
    id: 'personajes',
    name: '🦸 Personajes',
    words: words(`Goku, Pikachu, Mario, Sonic, Cenicienta, Blancanieves, Pinocho, Aladino, Elsa, Woody, Yoda, Drácula, Frankenstein, Tarzán, Zorro, Chucky, Popeye, Garfield, Rapunzel, Medusa, Hércules, Condorito, Mafalda, Mujer Maravilla, Hombre Araña, Bob Esponja, Patricio Estrella, Homero Simpson, Bart Simpson, Ratón Mickey, Pato Donald, Tom y Jerry, Pantera Rosa, La Sirenita, Peter Pan, Darth Vader, Sherlock Holmes, Robin Hood, Papá Noel, El Grinch, El Guasón, Capitán América, Caperucita Roja, Don Quijote, El Chapulín Colorado, El Gato con Botas, El Ratón Pérez, Dumbledore, Gollum, Doraemon, Heidi, Candy, Naruto, Vegeta, Simba, Timón, Pumba, Baloo, Dory, Nemo, Megamente, Gru, Maléfica, Cupido, Thor, Hades, Zeus, Sansón, Bella Durmiente, La Bestia, Capitán Garfio, Ricitos de Oro, Los tres cerditos, El lobo feroz, Pájaro Loco, Correcaminos, El Coyote, Oso Yogui, Pedro Picapiedra, Mujer Araña, Profesor Jirafales, Doña Florinda, Señor Barriga, Conde Drácula, El hombre lobo, Caballero de la noche, Indiana Jones, James Bond, Juana de Arco, El Principito, Hada madrina, Conejo de Pascua`),
  },
  {
    id: 'comida',
    name: '🍕 Comida',
    words: words(`Pizza, Hamburguesa, Sushi, Tacos, Ceviche, Empanada, Arepa, Espagueti, Helado, Palomitas, Sandía, Piña, Plátano, Aguacate, Limón, Cebolla, Ajo, Chocolate, Churros, Ensalada, Parrillada, Tamales, Guacamole, Café, Mango, Coco, Uvas, Maíz, Chicle, Galletas, Panqueques, Langosta, Pollo a la brasa, Huevo frito, Pan con queso, Sopa de pollo, Torta de cumpleaños, Papas fritas, Perro caliente, Lomo saltado, Algodón de azúcar, Ají picante, Arroz con pollo, Arroz con leche, Jugo de naranja, Café con leche, Manzana acaramelada, Carne asada, Puré de papas, Helado de vainilla, Agua de coco, Queso, Jamón, Pan, Arroz, Lentejas, Sopa, Lasaña, Tortilla, Burrito, Nachos, Quesadilla, Paella, Croissant, Dona, Flan, Gelatina, Turrón, Mermelada, Miel, Mantequilla, Yogur, Cereal, Zanahoria, Tomate, Brócoli, Pepino, Berenjena, Fresa, Naranja, Manzana, Cereza, Durazno, Papaya, Maracuyá, Pan con palta, Tacos al pastor, Arroz chaufa, Tallarines verdes, Causa rellena, Huevos revueltos, Sánguche de pollo, Leche con chocolate, Crema de cebolla, Pie de limón, Mazorca de maíz, Pollo frito, Alitas picantes, Ensalada de frutas, Galleta de la suerte`),
  },
  {
    id: 'profesiones',
    name: '👩‍🚒 Profesiones',
    words: words(`Bombero, Dentista, Policía, Cocinero, Astronauta, Peluquero, Fotógrafo, Mecánico, Payaso, Mago, Piloto, Azafata, Cirujano, Profesora, Juez, Pintor, Jardinero, Carpintero, Taxista, Mesero, Bailarina, Futbolista, Árbitro, Salvavidas, Pescador, Panadero, Periodista, Veterinario, Electricista, Plomero, Cartero, Detective, Torero, Barrendero, Programador, Arquitecto, Farmacéutico, Entrenador, Cantante de ópera, Guardia de seguridad, Chofer de bus, Paseador de perros, Director de orquesta, Domador de leones, Agente secreto, Profesor de yoga, Vendedor de helados, Maestro de ceremonias, Repartidor de pizza, Actor de telenovela, Conductor de tren, Modelo de pasarela, Médico forense, Árbitro de fútbol, Presidente del país, Profesor de baile, Abogado, Contador, Psicólogo, Enfermera, Pediatra, Biólogo, Químico, Geólogo, Minero, Albañil, Soldador, Sastre, Zapatero, Joyero, Carnicero, Florista, Lechero, Barbero, Tatuador, Escultor, Escritor, Poeta, Actor, Cantante, Locutor, Traductor, Bibliotecario, Conserje, Vigilante, Soldado, Marinero, Espía, Jinete, Boxeador, Chef, Barista, Agricultor, Apicultor, Animador de fiestas, Recogedor de basura, Director de cine, Doble de acción, Catador de vinos, Entrenador de perros, Guía de turistas, Técnico de sonido, Cuidador de zoológico, Limpiador de ventanas, Vendedor de seguros, Inspector de sanidad`),
  },
  {
    id: 'acciones',
    name: '🏃 Acciones',
    words: words(`Planchar, Cocinar, Dormir, Roncar, Estornudar, Nadar, Escalar, Pescar, Barrer, Llorar, Bostezar, Maquillarse, Afeitarse, Ducharse, Reír, Correr, Gritar, Susurrar, Toser, Besar, Abrazar, Rezar, Tejer, Aplaudir, Peinarse, Manejar, Cepillarse los dientes, Tomarse una foto, Cambiar un pañal, Lavar los platos, Pasear al perro, Tocar guitarra, Tocar batería, Bailar salsa, Bailar reguetón, Saltar la soga, Hacer yoga, Levantar pesas, Pintar una pared, Buscar las llaves, Matar un mosquito, Abrir un regalo, Correr al bus, Pedir matrimonio, Caminar en tacones, Comer con palitos, Volar una cometa, Armar una carpa, Montar bicicleta, Regar las plantas, Inflar un globo, Saltar, Caminar, Gatear, Rodar, Girar, Empujar, Jalar, Bucear, Remar, Patinar, Cabalgar, Boxear, Dibujar, Escribir, Leer, Estudiar, Cantar, Silbar, Masticar, Tragar, Soplar, Rascarse, Despertarse, Vestirse, Tropezar, Marearse, Espiar, Esconderse, Hacer una pizza, Ordeñar una vaca, Cortar cebolla, Comer un limón, Abrir una lata, Sacar la basura, Tender la cama, Doblar la ropa, Lavar el auto, Cambiar una llanta, Subir una escalera, Hablar por teléfono, Hacer la fila, Buscar señal, Tomar el sol, Patear un penal, Celebrar un gol, Atarse los zapatos, Ponerse lentes de contacto, Probarse ropa, Dar un discurso, Hacer malabares, Soplar las velas`),
  },
  {
    id: 'objetos',
    name: '📦 Objetos',
    words: words(`Paraguas, Celular, Tijeras, Escoba, Martillo, Licuadora, Lavadora, Televisor, Reloj, Espejo, Almohada, Lentes, Mochila, Llaves, Vela, Cámara, Micrófono, Semáforo, Escalera, Ventilador, Audífonos, Patineta, Globo, Guitarra, Piano, Tambor, Linterna, Destornillador, Hamaca, Ascensor, Imán, Telescopio, Brújula, Candado, Tostadora, Refrigerador, Cortina, Secadora de pelo, Cepillo de dientes, Papel higiénico, Control remoto, Silla de ruedas, Máquina de coser, Tabla de planchar, Olla a presión, Reloj despertador, Bolsa de dormir, Tarjeta de crédito, Lentes de sol, Cinta adhesiva, Caja fuerte, Pasta de dientes, Globo terráqueo, Caña de pescar, Reloj de arena, Casco de moto, Mesa, Silla, Cama, Sofá, Lámpara, Alfombra, Balde, Trapeador, Esponja, Jabón, Champú, Toalla, Peine, Perfume, Cuchillo, Tenedor, Cuchara, Plato, Vaso, Botella, Sartén, Olla, Horno, Microondas, Plancha, Lápiz, Borrador, Cuaderno, Regla, Grapadora, Calculadora, Computadora, Teclado, Impresora, Parlante, Cargador, Pila, Foco, Enchufe, Clavo, Serrucho, Pala, Rastrillo, Manguera, Maceta, Pelota, Raqueta, Bicicleta, Casco, Dado, Maleta, Billetera, Anillo, Collar, Corbata, Sombrero, Guante, Máquina de escribir, Bola de cristal, Lámpara de pie, Alarma de incendios, Tapa del inodoro, Rollo de cocina, Abrelatas eléctrico, Tarro de galletas, Silla mecedora, Colchón inflable, Palo de escoba, Aspiradora de mano, Mando de videojuegos, Cubo de Rubik, Cámara de seguridad, Chaleco salvavidas`),
  },
  {
    id: 'lugares',
    name: '🌎 Lugares',
    words: words(`Playa, Hospital, Aeropuerto, Cine, Gimnasio, Escuela, Supermercado, Discoteca, Iglesia, Cárcel, Zoológico, Circo, Biblioteca, Banco, Estadio, Museo, Desierto, Selva, París, Roma, Egipto, Cancún, Tokio, Hotel, Cementerio, Peluquería, Granja, Submarino, Metro, Gasolinera, Volcán, Castillo, Montaña rusa, Polo Norte, Nueva York, Machu Picchu, Las Vegas, Río de Janeiro, Casa embrujada, Isla desierta, Barco pirata, La Luna, Parque de diversiones, Torre Eiffel, Muralla China, Estación de tren, Sala de espera, Salón de clases, Centro comercial, Baño público, Buenos Aires, Estación espacial, Restaurante, Panadería, Farmacia, Ferretería, Lavandería, Librería, Teatro, Universidad, Oficina, Fábrica, Puerto, Muelle, Puente, Túnel, Parque, Bosque, Río, Lago, Cascada, Cueva, Glaciar, Pirámide, Palacio, Faro, Azotea, Sótano, Ático, Cocina, Balcón, Garaje, Ascensor, Madrid, Londres, Barcelona, Venecia, México, Brasil, Japón, China, India, Australia, Salar de Uyuni, Islas Galápagos, Estatua de la Libertad, Torre de Pisa, Coliseo romano, Triángulo de las Bermudas, Fondo del mar, Sala de operaciones, Cabina telefónica, Estación de policía, Pista de baile, Parque acuático, Campo de fútbol, Casa del árbol, Tienda de mascotas, Ciudad de México, Cataratas del Iguazú`),
  },
  {
    id: 'deportes',
    name: '⚽ Deportes',
    words: words(`Fútbol, Básquet, Vóley, Tenis, Natación, Boxeo, Karate, Surf, Esquí, Ciclismo, Golf, Béisbol, Atletismo, Gimnasia, Patinaje, Escalada, Equitación, Esgrima, Judo, Sumo, Bádminton, Billar, Bolos, Ajedrez, Paracaidismo, Buceo, Remo, Maratón, Pádel, Automovilismo, Patinaje sobre hielo, Tiro con arco, Lucha libre, Salto de altura, Salto largo, Salto con garrocha, Lanzamiento de jabalina, Tenis de mesa, Nado sincronizado, Levantamiento de pesas, Carrera de relevos, Carrera de caballos, Fútbol americano, Fútbol de salón, Vóley playa, Ciclismo de montaña, Esquí acuático, Gimnasia rítmica, Carrera de autos, Artes marciales, Voleibol, Balonmano, Softbol, Fútsal, Triatlón, Pentatlón, Decatlón, Alpinismo, Senderismo, Motociclismo, Canotaje, Piragüismo, Vela, Pesca, Caza, Trampolín, Taekwondo, Capoeira, Pilates, Yoga, Halterofilia, Dardos, Petanca, Polo, Salto de trampolín, Salto triple, Lanzamiento de disco, Lanzamiento de bala, Tiro al blanco, Tiro al arco, Carrera de obstáculos, Carrera de sacos, Vuelta ciclista, Baile deportivo, Hockey sobre hielo, Vuelo en parapente, Salto en paracaídas, Pesca deportiva, Marcha atlética, Caída libre, Escalada en hielo, Pelota vasca, Barras paralelas, Remo en pareja, Jalar la soga, Lucha de brazos`),
  },
  {
    id: 'peru',
    name: '🇵🇪 Perú',
    words: words(`Ceviche, Anticuchos, Picarones, Emoliente, Pachamanca, Causa, Tacacho, Juane, Marinera, Huayno, Cajón, Quena, Charango, Chullo, Alpaca, Cuy, Cóndor, Cusco, Arequipa, Iquitos, Máncora, Paracas, Huacachina, Miraflores, Combi, Mototaxi, Titicaca, Machu Picchu, Líneas de Nazca, Lomo saltado, Ají de gallina, Arroz con pollo, Pollo a la brasa, Papa a la huancaína, Papa rellena, Chicha morada, Mazamorra morada, Suspiro a la limeña, Turrón de Doña Pepa, Arroz chaufa, Leche de tigre, Gallito de las rocas, Perro sin pelo, Montaña de siete colores, Plaza de Armas, Señor de los Milagros, Fiestas Patrias, Caballo de paso, Danza de tijeras, Inti Raymi, Chan Chan, Vals criollo, Túpac Amaru, Paolo Guerrero, Lago Titicaca`),
  },
  {
    id: 'fiestas',
    name: '🎆 Navidad y Año Nuevo',
    words: words(`Panetón, Pavo, Nacimiento, Villancico, Reno, Trineo, Duende, Chimenea, Estrella, Campana, Regalo, Brindis, Champaña, Uvas, Petardo, Bengala, Maleta, Lentejas, Abrazo, Resaca, Calendario, Reloj, Fiesta, Confeti, Serpentinas, Propósitos, Trasnochar, Papá Noel, Árbol de Navidad, Cena de Navidad, Chocolate caliente, Noche Buena, Reyes Magos, Muñeco de nieve, Bastón de caramelo, Carta a Papá Noel, Amigo secreto, Luces de colores, Niño Jesús, Ropa interior amarilla, Doce uvas, Cuenta regresiva, Fuegos artificiales, Quemar el muñeco, Vuelta con maletas, Beso de medianoche, Año viejo, Dieta de enero, Fiesta de disfraces, Abrir los regalos, Brindar con todos, Primer día del año, Bajar de peso`),
  },
  {
    id: 'infancia',
    name: '🧸 Infancia y colegio',
    words: words(`Trompo, Canicas, Yoyó, Cometa, Columpio, Tobogán, Subibaja, Escondidas, Rayuela, Plastilina, Crayolas, Mochila, Lonchera, Recreo, Uniforme, Tarea, Examen, Pizarra, Tiza, Director, Kiosco, Triciclo, Patines, Muñeca, Peluche, Rompecabezas, Castigo, Travesura, Las escondidas, La gallinita ciega, Las sillas musicales, Saltar la soga, El gato y el ratón, Policías y ladrones, Carrito a control remoto, Carritos chocadores, Ratón de los dientes, Fiesta de cumpleaños, Hora sorpresa, Soplar burbujas, Bolsa de sorpresas, Libreta de notas, Reunión de padres, Clase de matemáticas, Acto del colegio, Viaje de promoción, Amigo imaginario, Casa de muñecas, Pistola de agua, Barco de papel, Avión de papel, Cuento para dormir`),
  },
  {
    id: 'musica',
    name: '🎵 Música y baile',
    words: words(`Guitarra, Piano, Violín, Batería, Trompeta, Flauta, Saxofón, Acordeón, Arpa, Maracas, Pandereta, Tambor, Ukelele, Armónica, Bongó, Salsa, Cumbia, Merengue, Bachata, Reguetón, Tango, Vals, Ballet, Flamenco, Mariachi, Ópera, Karaoke, Concierto, Coro, Orquesta, Micrófono, Audífonos, Director de orquesta, Guitarra eléctrica, Bajo eléctrico, Caja de música, Mesa de sonido, Cantante de ópera, Lluvia de aplausos, Baile de salón, Danza del vientre, Danza árabe, Baile en pareja, Paso de luna, Caminata lunar, Serenata de amor, Canción de cuna, Himno nacional, Marcha nupcial, Banda de rock, Disco de vinilo, Festival de música, Coro de iglesia, Tocar las palmas, Fila de baile`),
  },
]
