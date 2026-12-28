# Sorteos

Web para hacer sorteos y jugar en grupo, en español, gratis y sin anuncios.

**Web:** https://jansendev.github.io/sorteos/

| | Qué hace |
|---|---|
| 🎡 **Ruleta** | Escribe nombres u opciones, uno por línea, y gira. Puede quitar lo que salga para sacar varios seguidos, y tiene pantalla completa. |
| 🎲 **Dados** | De 1 a 12 dados de 4, 6, 8, 10, 12 o 20 caras, con suma total. Toca un dado para guardarlo y volver a lanzar solo los demás. |
| 🪙 **Moneda** | Cara o sello con conteo y rachas. Los dos lados se pueden renombrar (Sí / No, Yo / Tú…). |
| 🔢 **Número** | Uno o varios números entre un mínimo y un máximo, con o sin repetir y ordenados. |
| 🎟️ **Tómbola** | Ganadores y suplentes sin repetir, con suspenso. Opción de boletos (quien aparece más veces tiene más oportunidades). Copia el resultado o guárdalo como imagen 1080 × 1350. |
| 👥 **Equipos** | Reparte en equipos parejos (por número de equipos o por personas por equipo), con capitán, o sortea el orden de los turnos. |
| 🔥 **Retos** | Ruleta con listas listas para jugar (fiesta, castigos, preguntas, verdad o reto y una sección +18) o tus propios retos, y sortea también a quién le toca. |
| 🎭 **Charadas** | El celular en la frente: inclínalo hacia abajo si acertaste o hacia arriba para pasar. 14 categorías o tus palabras, simples, compuestas o mixtas, con marcador por jugador o por equipos. Sin sensor se juega tocando la pantalla. |
| 🍻 **La Previa** | Cartas con retos, duelos, votaciones, «yo nunca» y reglas, con los nombres del grupo. Tres niveles, con tragos (+18) o sin alcohol, por puntos, y con o sin reglas que duran varias cartas. Casi 400 cartas, y las que ya salieron se evitan en las siguientes partidas. Admite cartas propias y un paquete de Año Nuevo. |
| 🕵️ **Impostor** | Todos ven la misma palabra menos uno. Pistas, votación y última oportunidad para adivinarla. De 1 a 3 impostores. |
| 💣 **Bomba** | Di algo de la categoría y pasa el celular antes de que explote en un momento al azar. |
| 🤔 **¿Qué prefieres?** | Dilemas con conteo de votos: pierde la minoría. |
| 👑 **Rey de copas** | El clásico de cartas sin baraja, con tragos (+18) o por puntos. |

Las herramientas están en dos secciones, **Sorteos** y **Juegos**. Los juegos comparten la lista de jugadores; sus palabras y cartas están en `src/data/`. Los retos que piden un trabalenguas, un chiste, una canción o algo parecido traen uno ya escrito (`src/data/ayudas.ts`).

Además:

- **Azar justo:** todo sale de `crypto.getRandomValues`, con descarte para que ningún resultado tenga más probabilidad. La ruleta elige el ganador antes de girar y la animación solo lo muestra.
- **Compartir:** el botón «Compartir» crea un enlace con la lista dentro, para que otro abra la misma ruleta o sorteo.
- **Historial** de cada herramienta, **tema claro y oscuro**, **sonidos** (sintetizados, sin archivos) y **confeti**.
- **Sin internet:** se puede instalar como app (PWA) y funciona sin conexión.
- **Privado:** las listas se guardan solo en el navegador (`localStorage`); no hay servidor.
- Teclado: la barra espaciadora o Enter hacen la acción principal (girar, lanzar…).

## Tecnología

Vite + TypeScript sin framework. La ruleta se dibuja en Canvas; los dados y la moneda son CSS 3D; las animaciones usan la Web Animations API. El service worker (`sw.js`) lo genera un plugin de `vite.config.ts` con la lista de archivos de cada versión.

```bash
npm install
npm run dev      # http://localhost:5173/sorteos/
npm test         # pruebas de la lógica (Vitest)
npm run build    # dist/
```

## Publicación

Cada push a `main` corre las pruebas, compila y publica en GitHub Pages (`.github/workflows/publicar.yml`).

## App para Android

La app nativa (Kotlin + Jetpack Compose) vive en su propio repo privado, `JansenDev/sorteos-app`. Su pipeline «Publicar versión» sube cada APK firmado a los releases de **este** repo, y la web lo enlaza siempre en su última versión:

https://github.com/JansenDev/sorteos/releases/latest/download/Sorteos.apk

La web muestra una tarjeta con las dos opciones en el pie y un botón «📲 APK» en la cabecera (salvo en iPhone y iPad), junto a «⬇️ Instalar», que instala la app web o explica cómo hacerlo. No está en Play Store.
