import { h } from '../ui/dom'
import { howTo } from '../ui/howTo'
import { playersCard } from '../ui/players'
import { group, segmented } from '../ui/controls'
import { openGameScreen, vibrate, type GameScreen } from '../ui/gameScreen'
import { scoreboard, tally } from '../ui/tally'
import { buzzer, pop, rattle, tick } from '../ui/sound'
import { load, save } from '../lib/storage'
import { seenStore } from '../lib/seen'
import { Deck } from '../lib/deck'
import { randomBetween } from '../lib/random'
import { BOMB_TOPICS } from '../data/juegos'
import type { Tool } from './types'

type Fuse = 'corta' | 'normal' | 'larga'
/** Mínimo y máximo de segundos: el momento exacto es sorpresa. */
const FUSES: Record<Fuse, [number, number]> = { corta: [10, 25], normal: [20, 50], larga: [40, 90] }

const score = new Map<string, number>()

export const bomba: Tool = {
  id: 'bomba',
  name: 'Bomba',
  emoji: '💣',
  title: 'La bomba',
  description: 'Di algo de la categoría y pasa el celular rápido: pierde quien lo tenga en la mano cuando explote.',
  mount(root) {
    const s = { fuse: 'normal' as Fuse, ...load<{ fuse?: Fuse }>('bomba.ajustes', {}) }
    const seen = seenStore('bomba.vistas')
    let screen: GameScreen | null = null
    let timer = 0

    const board = h('div', { class: 'board-box' })
    const players = playersCard('👥 Jugadores (opcional)', 'Si escriben nombres, se lleva la cuenta de quién perdió. Es la misma lista de los demás juegos.')
    const fuse = segmented<Fuse>(
      'Mecha',
      [
        { value: 'corta', label: 'Corta' },
        { value: 'normal', label: 'Normal' },
        { value: 'larga', label: 'Larga' },
      ],
      s.fuse,
      (v) => ((s.fuse = v), save('bomba.ajustes', s), sync()),
    )
    const hint = h('p', { class: 'hint' })
    root.append(
      h(
        'div',
        { class: 'tool' },
        h(
          'section',
          { class: 'card stage' },
          howTo(
            ['📦', 'Sale una categoría, como «Cosas que hay en una cocina».'],
            ['🏃', 'Di una en voz alta, sin repetir, y pasa el celular.'],
            ['💥', 'Quien lo tenga cuando explote, pierde la ronda.'],
          ),
          h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => start() }, '💣 Empezar'),
          board,
        ),
        h('div', { class: 'side' }, h('section', { class: 'card stack' }, h('h2', null, '⚙️ Opciones'), group('Mecha', fuse.el, hint)), players.el),
      ),
    )
    sync()

    function sync() {
      hint.textContent = `Explota en algún momento entre ${FUSES[s.fuse][0]} y ${FUSES[s.fuse][1]} segundos.`
      const names = players.names().filter((n) => score.has(n))
      board.hidden = !names.length
      board.replaceChildren(
        h('p', { class: 'hint' }, 'Rondas perdidas'),
        scoreboard(names, score),
        h('button', { type: 'button', class: 'btn btn-sm', onclick: () => (score.clear(), sync()) }, '🧹 Reiniciar marcador'),
      )
    }
    function close() {
      clearTimeout(timer)
      screen?.close()
      screen = null
      sync()
    }
    function start() {
      if (screen) return
      screen = openGameScreen({ label: 'La bomba', onExit: close })
      pop()
      ready()
    }
    /** La categoría se ve antes de encender la mecha. */
    function ready() {
      const topic = new Deck(BOMB_TOPICS, seen.set).draw()
      seen.save()
      screen!.tone('#ffc233', '#1c1838')
      screen!.show(
        'center',
        h('p', { class: 'game-small' }, 'La categoría es'),
        h('p', { class: 'game-big' }, topic),
        h(
          'div',
          { class: 'game-actions' },
          h('button', { type: 'button', class: 'btn game-skip', onclick: ready }, 'Otra'),
          h('button', { type: 'button', class: 'btn btn-xl game-next', onclick: () => light(topic) }, '🔥 Encender'),
        ),
      )
    }
    function light(topic: string) {
      const [min, max] = FUSES[s.fuse]
      const total = randomBetween(min * 1000, max * 1000)
      const begin = performance.now()
      const bomb = h('p', { class: 'bomb', 'aria-hidden': 'true' }, '💣')
      screen!.tone('#1c1838', '#ffffff')
      screen!.show('center', bomb, h('p', { class: 'game-big' }, topic), h('p', { class: 'game-small' }, 'Di una y pasa el celular'))
      const beat = () => {
        const done = (performance.now() - begin) / total
        if (done >= 1) return explode()
        tick()
        bomb.classList.toggle('beat')
        // Late más rápido hacia el final, con algo de azar para no delatar el momento.
        timer = window.setTimeout(beat, Math.min(Math.max(120, 900 - 650 * done + randomBetween(-120, 120)), total - (performance.now() - begin) + 5))
      }
      beat()
    }
    function explode() {
      rattle(10, 500)
      buzzer()
      vibrate([400, 100, 400])
      const names = players.names()
      const again = h('button', { type: 'button', class: 'btn btn-xl game-next', onclick: ready }, 'Siguiente ronda')
      screen!.tone('#ff4d6d', '#ffffff')
      screen!.show(
        'center',
        h('p', { class: 'game-count-down' }, '💥'),
        h('p', { class: 'game-big' }, '¡Explotó!'),
        names.length > 0 && [h('p', { class: 'game-small' }, '¿Quién la tenía?'), tally(names, score, 1, () => again.focus())],
        again,
      )
    }
    return {
      primary: start,
      destroy: () => {
        clearTimeout(timer)
        screen?.close()
        screen = null
      },
    }
  },
}
