import { h } from '../ui/dom'
import { howTo } from '../ui/howTo'
import { playersCard } from '../ui/players'
import { chip, group, segmented, stepper, toggle } from '../ui/controls'
import { openGameScreen, vibrate, type GameScreen } from '../ui/gameScreen'
import { scoreboard } from '../ui/tally'
import { beep, buzzer, correct, fanfare, pop } from '../ui/sound'
import { confetti } from '../ui/confetti'
import { toast } from '../ui/toast'
import { load, save } from '../lib/storage'
import { seenStore } from '../lib/seen'
import { Deck } from '../lib/deck'
import { ImpostorGame, maxImpostors } from '../lib/impostor'
import { CATEGORIES } from '../data/charadas'
import type { Tool } from './types'

/** Puntos de las rondas jugadas desde que se abrió la web. */
const score = new Map<string, number>()

export const impostor: Tool = {
  id: 'impostor',
  name: 'Impostor',
  emoji: '🕵️',
  title: 'El impostor',
  description: 'Todos ven la misma palabra en secreto, menos uno. Den pistas, sospechen y voten para descubrir quién no la sabe.',
  mount(root) {
    const defaults = { cats: ['animales', 'comida', 'lugares', 'objetos'], count: 1, clue: true, minutes: 3 }
    const s = { ...defaults, ...load<Partial<typeof defaults>>('impostor.ajustes', {}) }
    const persist = () => save('impostor.ajustes', s)
    const seen = seenStore('impostor.vistas')
    let screen: GameScreen | null = null
    let interval = 0

    const board = h('div', { class: 'board-box' })
    const startBtn = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => start() }, '🕵️ Empezar ronda')
    const players = playersCard('👥 Jugadores', 'Uno por línea, mínimo 3. Es la misma lista de los demás juegos.')
    const chips = CATEGORIES.map((c) => {
      const el = chip(c.name, () => {
        s.cats = s.cats.includes(c.id) ? s.cats.filter((id) => id !== c.id) : [...s.cats, c.id]
        persist()
        sync()
      })
      return { id: c.id, el }
    })
    const count = stepper('Impostores', { min: 1, max: 3, value: s.count, onChange: (v) => ((s.count = v), persist()) })
    const minutes = segmented(
      'Tiempo para conversar',
      [2, 3, 5].map((v) => ({ value: v, label: `${v} min` })),
      s.minutes,
      (v) => ((s.minutes = v), persist()),
    )
    root.append(
      h(
        'div',
        { class: 'tool' },
        h(
          'section',
          { class: 'card stage' },
          howTo(
            ['📱', 'Pasen el celular: cada quien ve su palabra a solas. Al impostor le sale que no la sabe.'],
            ['💬', 'Por turnos, cada uno dice una sola palabra como pista, sin ser demasiado obvio.'],
            ['👉', 'Conversen y voten. Si acusan a un inocente, gana el impostor.'],
            ['🎯', 'Si lo atrapan, todavía puede ganar adivinando la palabra.'],
          ),
          startBtn,
          board,
        ),
        h(
          'div',
          { class: 'side' },
          players.el,
          h('section', { class: 'card' }, h('h2', null, '📦 Categorías'), h('p', { class: 'hint chips-hint' }, 'De aquí sale la palabra secreta.'), h('div', { class: 'chips' }, chips.map((c) => c.el))),
          h(
            'section',
            { class: 'card stack' },
            h('h2', null, '⚙️ Opciones'),
            count.el,
            h('p', { class: 'hint' }, 'Para 2 impostores hacen falta 5 jugadores; para 3, 7.'),
            toggle('Dar una pista al impostor', s.clue, (v) => ((s.clue = v), persist()), 'Le muestra la categoría de la palabra.'),
            group('Tiempo para conversar', minutes.el),
          ),
        ),
      ),
    )
    sync()

    function sync() {
      chips.forEach((c) => c.el.setAttribute('aria-pressed', String(s.cats.includes(c.id))))
      const names = players.names().filter((n) => score.has(n))
      board.hidden = !names.length
      board.replaceChildren(
        scoreboard(names, score),
        h('button', { type: 'button', class: 'btn btn-sm', onclick: () => (score.clear(), sync()) }, '🧹 Reiniciar marcador'),
      )
    }

    function start() {
      if (screen) return
      const names = players.names()
      if (names.length < 3) {
        players.focus()
        return toast('Escribe al menos 3 jugadores, uno por línea')
      }
      const cats = CATEGORIES.filter((c) => s.cats.includes(c.id))
      if (!cats.length) return toast('Elige al menos una categoría')
      if (s.count > maxImpostors(names.length)) toast(`Con ${names.length} jugadores va ${maxImpostors(names.length)} impostor${maxImpostors(names.length) === 1 ? '' : 'es'}`)
      const word = new Deck([...new Set(cats.flatMap((c) => c.words))], seen.set).draw()
      seen.save()
      const g = new ImpostorGame(names, word, cats.find((c) => c.words.includes(word))!.name, s.count)
      screen = openGameScreen({ label: 'El impostor', onExit: close })
      pop()
      pass(g, 0)
    }

    function close() {
      clearInterval(interval)
      screen?.close()
      screen = null
      sync()
    }

    const big = (text: string) => h('p', { class: 'game-big' }, text)
    const small = (text: string) => h('p', { class: 'game-small' }, text)
    const button = (text: string, run: () => void) => h('button', { type: 'button', class: 'btn btn-xl game-next', onclick: run }, text)

    /** Cada jugador ve su palabra a solas. */
    function pass(g: ImpostorGame, i: number) {
      if (i === g.players.length) return talk(g)
      const name = g.players[i]
      screen!.tone('#4361ee', '#ffffff')
      screen!.show('center', small(`${i + 1} de ${g.players.length}`), big(`Pásale el celular a ${name}`), small('Que nadie más mire la pantalla.'), button(`Soy ${name}, ver mi palabra`, () => reveal(g, i)))
    }
    function reveal(g: ImpostorGame, i: number) {
      const isImpostor = g.impostors.has(g.players[i])
      // Mismo color y misma forma para todos: que no se note de lejos quién es.
      screen!.tone('#1c1838', '#ffffff')
      screen!.show(
        'center',
        small(isImpostor ? 'No sabes la palabra' : 'La palabra es'),
        big(isImpostor ? '🕵️ Eres el impostor' : g.word),
        small(isImpostor ? (s.clue ? `Pista: ${g.category}. Disimula.` : 'Escucha las pistas y disimula.') : 'Da una pista que no sea muy obvia.'),
        button('Listo, ocultar', () => pass(g, i + 1)),
      )
    }

    function talk(g: ImpostorGame) {
      const clock = h('p', { class: 'game-count-down small', role: 'timer' })
      const end = performance.now() + s.minutes * 60_000
      let last = -1
      const tickClock = () => {
        const left = Math.max(0, Math.ceil((end - performance.now()) / 1000))
        if (left === last) return
        last = left
        clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
        if (left > 0 && left <= 5) beep()
        if (left === 0) {
          clearInterval(interval)
          buzzer()
          vibrate([200, 80, 200])
          vote(g)
        }
      }
      screen!.tone('#06d6a0', '#1c1838')
      screen!.show('center', small('Empieza dando una pista'), big(g.starter), clock, small('Den una o dos vueltas de pistas y luego conversen.'), button('👉 Votar ya', () => (clearInterval(interval), vote(g))))
      tickClock()
      interval = window.setInterval(tickClock, 200)
    }

    function vote(g: ImpostorGame) {
      const left = g.impostors.size - g.caught.size
      screen!.tone('#ffc233', '#1c1838')
      screen!.show(
        'center',
        big('¿A quién acusan?'),
        small(`A la cuenta de tres, señalen todos. ${left > 1 ? `Quedan ${left} impostores.` : 'Toquen a quien tenga más votos.'}`),
        h(
          'div',
          { class: 'chips tally' },
          g.players.filter((p) => !g.caught.has(p)).map((p) => h('button', { type: 'button', class: 'mark', onclick: () => accuse(g, p) }, p)),
        ),
      )
    }

    function accuse(g: ImpostorGame, player: string) {
      if (!g.accuse(player)) {
        buzzer()
        return end(g, `${player} era inocente`)
      }
      correct()
      if (!g.lastChance) {
        screen!.tone('#06d6a0', '#1c1838')
        return screen!.show('center', big(`¡${player} era impostor!`), small('Pero queda otro entre ustedes.'), button('Seguir votando', () => vote(g)))
      }
      screen!.tone('#ff8c42', '#1c1838')
      screen!.show(
        'center',
        big(`¡${player} era impostor!`),
        small('Última oportunidad: que diga en voz alta cuál cree que es la palabra.'),
        button('👀 Ver la palabra', () => {
          screen!.show(
            'center',
            small('La palabra era'),
            big(g.word),
            small('¿La adivinó?'),
            h(
              'div',
              { class: 'game-actions' },
              h('button', { type: 'button', class: 'btn game-skip', onclick: () => (g.guess(true), end(g, 'Adivinó la palabra')) }, 'Sí'),
              button('No', () => (g.guess(false), end(g, 'No la adivinó'))),
            ),
          )
        }),
      )
    }

    function end(g: ImpostorGame, why: string) {
      g.players.forEach((p) => score.set(p, score.get(p) ?? 0))
      g.points().forEach(([p, n]) => score.set(p, score.get(p)! + n))
      const group = g.winner === 'grupo'
      const who = [...g.impostors].join(' y ')
      screen!.tone(null)
      screen!.show(
        'previa end',
        big(group ? '🎉 ¡Ganó el grupo!' : g.impostors.size > 1 ? '🕵️ ¡Ganaron los impostores!' : '🕵️ ¡Ganó el impostor!'),
        small(`${why}. ${g.impostors.size > 1 ? 'Los impostores eran' : 'El impostor era'} ${who} y la palabra, «${g.word}».`),
        scoreboard(g.players, score),
        h(
          'div',
          { class: 'game-actions' },
          h('button', { type: 'button', class: 'btn', onclick: close }, 'Salir'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => (close(), start()) }, 'Otra ronda'),
        ),
      )
      fanfare()
      confetti()
    }

    return {
      primary: start,
      destroy: () => {
        clearInterval(interval)
        screen?.close()
        screen = null
      },
    }
  },
}
