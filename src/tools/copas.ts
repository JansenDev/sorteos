import { h } from '../ui/dom'
import { howTo } from '../ui/howTo'
import { playersCard } from '../ui/players'
import { group, segmented } from '../ui/controls'
import { openGameScreen, vibrate, type GameScreen } from '../ui/gameScreen'
import { DRINKS_NOTICE, adultsOnly } from '../ui/adults'
import { scoreboard, tally } from '../ui/tally'
import { fanfare, pop } from '../ui/sound'
import { confetti } from '../ui/confetti'
import { toast } from '../ui/toast'
import { load, save } from '../lib/storage'
import { fillText, type Mode } from '../lib/previa'
import { CopasGame } from '../lib/copas'
import { COPAS } from '../data/juegos'
import type { Tool } from './types'

/** La partida se conserva al cambiar de pestaña dentro de la web. */
let game: { copas: CopasGame; score: Map<string, number> } | null = null

export const copas: Tool = {
  id: 'copas',
  name: 'Rey de copas',
  emoji: '👑',
  title: 'Rey de copas',
  description: 'El clásico de cartas sin necesitar baraja: cada número tiene su regla y el cuarto rey cumple el castigo que armaron los otros tres.',
  mount(root) {
    const s = { mode: 'puntos' as Mode, ...load<{ mode?: Mode }>('copas.ajustes', {}) }
    let screen: GameScreen | null = null
    const hint = h('p', { class: 'hint' })
    const list = h('dl', { class: 'rules-list' })
    const resumeBtn = h('button', { type: 'button', class: 'btn btn-xl', onclick: () => open() }, '▶️ Continuar')
    const players = playersCard('👥 Jugadores', 'Uno por línea, mínimo 2 y en el orden en que están sentados. Es la misma lista de los demás juegos.')
    const mode = segmented<Mode>(
      'Cómo se juega',
      [
        { value: 'puntos', label: '🥤 Sin alcohol' },
        { value: 'tragos', label: '🍺 Con tragos' },
      ],
      s.mode,
      (v) => ((s.mode = v), save('copas.ajustes', s), sync()),
    )
    root.append(
      h(
        'div',
        { class: 'tool' },
        h(
          'section',
          { class: 'card stage' },
          howTo(['🃏', 'Por turnos, saquen una carta y cumplan su regla.'], ['📌', 'El 8, la J y la Q siguen valiendo hasta que salga otra igual.'], ['👑', 'Los tres primeros reyes arman un castigo; el cuarto lo cumple y termina el juego.']),
          h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => begin() }, '👑 Nueva partida'),
          resumeBtn,
        ),
        h(
          'div',
          { class: 'side' },
          players.el,
          h('section', { class: 'card stack' }, h('h2', null, '⚙️ Opciones'), group('Cómo se juega', mode.el, hint)),
          h('section', { class: 'card' }, h('h2', null, '📖 Qué hace cada carta'), list),
        ),
      ),
    )
    sync()

    function sync() {
      hint.textContent = s.mode === 'tragos' ? 'Solo mayores de 18. Un trago es un sorbo, no un vaso. Si vas a manejar, juega sin alcohol.' : 'En vez de beber se suman puntos: toquen el nombre de quien pierda.'
      resumeBtn.hidden = !game
      list.replaceChildren(
        ...COPAS.flatMap((r) => [h('dt', null, r.rank), h('dd', null, h('strong', null, `${r.name}. `), fillText(r.text, s.mode, 1, { a: 'Quien la saque' }))]),
        h('dt', null, 'K'),
        h('dd', null, h('strong', null, 'Rey. '), 'Los tres primeros eligen qué, cómo y cuánto dura el castigo. El cuarto lo cumple.'),
      )
    }
    function begin() {
      if (screen) return
      const names = players.names()
      if (names.length < 2) {
        players.focus()
        return toast('Escribe al menos 2 jugadores, uno por línea')
      }
      const run = () => {
        game = { copas: new CopasGame(names, s.mode), score: new Map() }
        open()
      }
      if (s.mode === 'tragos') adultsOnly(DRINKS_NOTICE, run)
      else run()
    }
    function open() {
      if (!game || screen) return
      screen = openGameScreen({ label: 'Rey de copas', onExit: close })
      pop()
      paint()
    }
    function close() {
      screen?.close()
      screen = null
      sync()
    }
    function paint() {
      const { copas: g, score } = game!
      const { card, player, name, text } = g.current
      const red = card.suit === '♥' || card.suit === '♦'
      const next = h('button', { type: 'button', class: 'btn btn-xl game-next', onclick: () => (g.finished ? end() : (g.draw(), pop(), vibrate(20), paint())) }, g.finished ? 'Castigo cumplido' : 'Sacar carta')
      screen!.tone('#0b6e4f', '#ffffff')
      screen!.show(
        'previa copas',
        h('div', { class: 'game-top' }, h('span', null, `👑 ${g.kings}/4`), h('span', null, `Quedan ${g.left}`)),
        h(
          'div',
          { class: 'game-card' },
          h('p', { class: 'game-small' }, `Turno de ${player}`),
          h('div', { class: red ? 'poker red' : 'poker', role: 'img', 'aria-label': `${card.rank} de ${{ '♠': 'espadas', '♥': 'corazones', '♦': 'diamantes', '♣': 'tréboles' }[card.suit]}` }, h('b', null, card.rank), h('span', null, card.suit)),
          h('p', { class: 'game-kind' }, name),
          h('p', { class: 'game-text long' }, text),
        ),
        g.active.size > 0 &&
          h(
            'section',
            { class: 'game-rules-box' },
            h('p', { class: 'help-title' }, '📌 Siguen valiendo'),
            h('ul', { class: 'game-rules' }, [...g.active.values()].map((t) => h('li', { title: t.text }, h('strong', null, t.card.rank), ` ${t.name}: ${t.player}`))),
          ),
        g.mode === 'puntos' && h('div', { class: 'game-marks' }, h('p', { class: 'game-small' }, '¿Quién suma 1?'), tally(g.players, score)),
        next,
      )
      next.focus({ preventScroll: true })
    }
    function end() {
      const { copas: g, score } = game!
      game = null
      screen!.tone(null)
      screen!.show(
        'previa end',
        h('p', { class: 'game-big' }, '👑 ¡Salieron los cuatro reyes!'),
        g.mode === 'puntos' ? scoreboard(g.players, score) : h('p', { class: 'game-small' }, 'Un vaso de agua para todos y nadie maneja. ¡Salud!'),
        h(
          'div',
          { class: 'game-actions' },
          h('button', { type: 'button', class: 'btn', onclick: close }, 'Salir'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => ((game = { copas: new CopasGame(g.players, g.mode), score: new Map() }), paint()) }, 'Jugar otra vez'),
        ),
      )
      fanfare()
      confetti()
    }
    return {
      primary: begin,
      destroy: () => {
        screen?.close()
        screen = null
      },
    }
  },
}
