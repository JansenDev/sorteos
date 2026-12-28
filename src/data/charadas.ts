export interface Category {
  id: string
  name: string
  words: readonly string[]
}

const words = (text: string): string[] => text.split(',').map((w) => w.trim()).filter(Boolean)

export const CATEGORIES: readonly Category[] = [
  {
    id: 'peliculas',
    name: '🎬 Películas y series',
    words: words(`Titanic, El rey león, Harry Potter, Shrek, Toy Story, Avatar, Matrix, Rocky, Tiburón, Coco, Frozen, Jurassic Park, La casa de papel, El juego del calamar, Stranger Things, Los Simpson, Star Wars, El Padrino, Buscando a Nemo, Rápidos y furiosos, Piratas del Caribe, King Kong, El exorcista, Mi pobre angelito, Volver al futuro, Forrest Gump, Gladiador, Los vengadores, Spider-Man, Batman, Friends, Breaking Bad, Juego de tronos, Merlina, Betty la fea, El chavo del 8, Barbie, Los Increíbles, Monsters Inc., Misión imposible`),
  },
  {
    id: 'animales',
    name: '🐵 Animales',
    words: words(`Perro, Gato, Elefante, Jirafa, Canguro, Pingüino, Cocodrilo, Mono, León, Gallina, Pato, Vaca, Caballo, Serpiente, Tortuga, Rana, Tiburón, Delfín, Pulpo, Cangrejo, Águila, Búho, Loro, Murciélago, Oso polar, Koala, Perezoso, Llama, Cuy, Flamenco, Pavo real, Camello, Hipopótamo, Rinoceronte, Gorila, Araña, Mosquito, Abeja, Mariposa, Caracol, Hormiga, Conejo`),
  },
  {
    id: 'famosos',
    name: '⭐ Famosos',
    words: words(`Shakira, Lionel Messi, Cristiano Ronaldo, Bad Bunny, Karol G, Michael Jackson, Madonna, Beyoncé, Taylor Swift, Rihanna, Lady Gaga, Elvis Presley, Freddie Mercury, Luis Miguel, Juan Gabriel, Ricky Martin, Jennifer Lopez, Daddy Yankee, Maluma, Dwayne Johnson, Will Smith, Tom Cruise, Leonardo DiCaprio, Brad Pitt, Angelina Jolie, Johnny Depp, Jackie Chan, Bruce Lee, Arnold Schwarzenegger, Sylvester Stallone, Salma Hayek, Pedro Pascal, Pelé, Diego Maradona, Neymar, Rafael Nadal, Serena Williams, Usain Bolt, Michael Jordan, Albert Einstein, Frida Kahlo, Charles Chaplin`),
  },
  {
    id: 'personajes',
    name: '🦸 Personajes',
    words: words(`Superman, Mujer Maravilla, Hulk, Iron Man, Goku, Pikachu, Mario Bros, Sonic, Bob Esponja, Patricio Estrella, Homero Simpson, Mickey Mouse, Pato Donald, Bugs Bunny, Scooby-Doo, Tom y Jerry, Pantera Rosa, Cenicienta, Blancanieves, La Sirenita, Peter Pan, Pinocho, Aladino, Elsa, Woody, Buzz Lightyear, Darth Vader, Yoda, Drácula, Frankenstein, Sherlock Holmes, Robin Hood, Tarzán, Zorro, Papá Noel, El Grinch, Chucky, El Guasón, Capitán América, Minions, Hello Kitty, Popeye`),
  },
  {
    id: 'comida',
    name: '🍕 Comida',
    words: words(`Pizza, Hamburguesa, Sushi, Tacos, Ceviche, Empanada, Arepa, Pollo a la brasa, Espagueti, Helado, Palomitas, Sandía, Piña, Plátano, Aguacate, Limón, Cebolla, Ajo, Huevo frito, Pan con queso, Sopa caliente, Chocolate, Churros, Torta de cumpleaños, Papas fritas, Hot dog, Ensalada, Parrillada, Lomo saltado, Tamales, Guacamole, Café, Mango, Coco, Uvas, Maíz, Chicle, Algodón de azúcar, Galletas, Panqueques, Langosta, Ají picante`),
  },
  {
    id: 'profesiones',
    name: '👩‍🚒 Profesiones',
    words: words(`Bombero, Dentista, Policía, Cocinero, Astronauta, Peluquero, Fotógrafo, Mecánico, Payaso, Mago, Piloto, Azafata, Cirujano, Profesora, Juez, Pintor, Jardinero, Carpintero, Taxista, Mesero, Cantante de ópera, DJ, Bailarina, Futbolista, Árbitro, Salvavidas, Pescador, Panadero, Periodista, Veterinario, Electricista, Plomero, Cartero, Detective, Torero, Barrendero, Programador, Arquitecto, Farmacéutico, Entrenador, Vendedor, Modelo`),
  },
  {
    id: 'acciones',
    name: '🏃 Acciones',
    words: words(`Cepillarse los dientes, Manejar un auto, Planchar, Cocinar, Dormir, Roncar, Estornudar, Nadar, Escalar, Pescar, Tomarse un selfie, Cambiar un pañal, Lavar los platos, Pasear al perro, Tocar guitarra, Tocar batería, Barrer, Llorar, Bostezar, Bailar salsa, Bailar reguetón, Saltar la soga, Hacer yoga, Levantar pesas, Pintar una pared, Maquillarse, Afeitarse, Ducharse, Buscar las llaves, Matar un mosquito, Abrir un regalo, Correr al bus, Pedir matrimonio, Caminar en tacones, Comer con palitos, Volar una cometa, Armar una carpa, Montar bicicleta, Regar las plantas, Inflar un globo`),
  },
  {
    id: 'objetos',
    name: '📦 Objetos',
    words: words(`Paraguas, Celular, Tijeras, Escoba, Martillo, Licuadora, Lavadora, Televisor, Reloj, Espejo, Almohada, Lentes, Mochila, Llaves, Vela, Cámara, Micrófono, Semáforo, Escalera, Ventilador, Secadora de pelo, Cepillo de dientes, Papel higiénico, Control remoto, Audífonos, Silla de ruedas, Patineta, Globo, Guitarra, Piano, Tambor, Linterna, Destornillador, Hamaca, Ascensor, Imán, Telescopio, Brújula, Candado, Tostadora, Refrigerador, Cortina`),
  },
  {
    id: 'lugares',
    name: '🌎 Lugares',
    words: words(`Playa, Hospital, Aeropuerto, Cine, Gimnasio, Escuela, Supermercado, Discoteca, Iglesia, Cárcel, Zoológico, Circo, Biblioteca, Banco, Estadio, Museo, Montaña rusa, Desierto, Selva, Polo Norte, París, Nueva York, Machu Picchu, Las Vegas, Roma, Egipto, Hollywood, Río de Janeiro, Cancún, Tokio, Hotel, Cementerio, Casa embrujada, Peluquería, Granja, Isla desierta, Submarino, Barco pirata, La Luna, Metro, Dentista, Gasolinera`),
  },
  {
    id: 'deportes',
    name: '⚽ Deportes',
    words: words(`Fútbol, Básquet, Vóley, Tenis, Natación, Boxeo, Karate, Surf, Esquí, Ciclismo, Golf, Béisbol, Rugby, Atletismo, Gimnasia, Patinaje sobre hielo, Escalada, Equitación, Esgrima, Tiro con arco, Judo, Lucha libre, Sumo, Ping-pong, Bádminton, Billar, Bolos, Ajedrez, Paracaidismo, Buceo, Remo, Salto de altura, Lanzamiento de jabalina, Maratón, Pádel, Hockey, Automovilismo, Halterofilia, Skateboarding, Waterpolo`),
  },
]
