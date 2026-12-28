import { h } from '../ui/dom'
import { howTo } from '../ui/howTo'
import { group, segmented } from '../ui/controls'
import { openGameScreen, type GameScreen } from '../ui/gameScreen'
import { correct, pop } from '../ui/sound'
import { toast } from '../ui/toast'
import { load, save } from '../lib/storage'
import { seenStore } from '../lib/seen'
import { Deck } from '../lib/deck'
import { DILEMMAS, type Dilemma } from '../data/juegos'
import type { Tool } from './types'

type Tone = 'todos' | 'atrevidas' | 'mixtas'

export const prefieres: Tool = {
  id: 'prefieres',
  name: '¿Qué prefieres?',
  emoji: '🤔',
  title: '¿Qué prefieres?',
  description: 'Dos opciones difíciles y hay que elegir una. Voten todos: la minoría pierde.',
  mount(root) {
    const s = { tone: 'todos' as Tone, ...load<{ tone?: Tone }>('prefieres.ajustes', {}) }
    const seen = seenStore('prefieres.vistas')
    let screen: GameScreen | null = null
    const tone = segmented<Tone>(
      'Preguntas',
      [
        { value: 'todos', label: 'Para todos' },
        { value: 'mixtas', label: 'Mezcladas' },
        { value: 'atrevidas', label: '🌶️ Atrevidas' },
      ],
      s.tone,
      (v) => ((s.tone = v), save('prefieres.ajustes', s)),
    )
    root.append(
      h(
        'div',
        { class: 'tool' },
        h(
          'section',
          { class: 'card stage' },
          howTo(
            ['📖', 'Lean las dos opciones en voz alta.'],
            ['✋', 'A la cuenta de tres, cada quien levanta la mano por una. Toquen la opción una vez por cada voto.'],
            ['😈', 'La minoría pierde: toma, suma un punto o cumple un reto, como acuerden.'],
          ),
          h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => start() }, '🤔 Empezar'),
        ),
        h('div', { class: 'side' }, h('section', { class: 'card stack' }, h('h2', null, '⚙️ Opciones'), group('Preguntas', tone.el, h('p', { class: 'hint' }, 'Las atrevidas hablan de parejas, ex y citas.')))),
      ),
    )

    function close() {
      screen?.close()
      screen = null
    }
    function start() {
      if (screen) return
      screen = openGameScreen({ label: '¿Qué prefieres?', onExit: close })
      next()
    }
    function next() {
      const usable = DILEMMAS.filter((d) => s.tone === 'mixtas' || d.bold === (s.tone === 'atrevidas'))
      const text = new Deck(usable.map((d) => d.a), seen.set).draw()
      seen.save()
      pop()
      ask(usable.find((d) => d.a === text)!)
    }
    function ask(d: Dilemma) {
      const votes = [0, 0]
      const options = [d.a, d.b].map((text, i) => {
        const n = h('b', null, '0')
        const el = h('button', { type: 'button', class: `option option-${i}`, onclick: () => ((votes[i]++, n.textContent = String(votes[i]), pop())) }, h('span', null, text), n)
        return { el, n }
      })
      const verdict = h('p', { class: 'game-small', 'aria-live': 'polite' }, 'Toquen una opción por cada voto')
      const see = h('button', { type: 'button', class: 'btn game-skip', onclick: () => count() }, 'Ver quién pierde')
      const count = () => {
        const total = votes[0] + votes[1]
        if (!total) return toast('Primero anoten los votos')
        const lose = votes[0] === votes[1] ? -1 : votes[0] < votes[1] ? 0 : 1
        options.forEach(({ el, n }, i) => {
          el.disabled = true
          el.classList.toggle('lost', i === lose)
          n.textContent = `${Math.round((votes[i] / total) * 100)} %`
        })
        see.disabled = true
        verdict.textContent = lose < 0 ? '¡Empate! Pierden todos.' : votes[lose] === 0 ? '¡Unánime! Se salvan todos.' : `Pierde la minoría: ${votes[lose]} ${votes[lose] === 1 ? 'voto' : 'votos'}.`
        correct()
      }
      screen!.show(
        'versus',
        h('p', { class: 'game-top' }, '¿Qué prefieres?'),
        h('div', { class: 'options' }, options[0].el, h('span', { class: 'or', 'aria-hidden': 'true' }, 'o'), options[1].el),
        verdict,
        h('div', { class: 'game-actions even' }, see, h('button', { type: 'button', class: 'btn game-next', onclick: next }, 'Siguiente')),
      )
    }
    return { primary: start, destroy: close }
  },
}
