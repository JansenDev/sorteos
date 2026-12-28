import { h } from '../ui/dom'
import { helpBox } from '../ui/helpBox'
import { playersCard } from '../ui/players'
import { group, segmented } from '../ui/controls'
import { openGameScreen, vibrate, type GameScreen } from '../ui/gameScreen'
import { showResult } from '../ui/dialog'
import { fanfare, pop, skipped } from '../ui/sound'
import { confetti } from '../ui/confetti'
import { toast } from '../ui/toast'
import { load, save } from '../lib/storage'
import { pick } from '../lib/random'
import { inkFor } from '../lib/colors'
import { PreviaGame, type Mode } from '../lib/previa'
import { FINAL_DARES, KINDS, type Level } from '../data/previa'
import { helpFor } from '../data/ayudas'
import type { Tool } from './types'

const LEVEL_HINT: Record<Level, string> = {
  1: 'Para romper el hielo, apto para cualquier grupo.',
  2: 'Más atrevido: secretos, bailes y vergüenza ajena.',
  3: 'Coqueteo y preguntas subidas de tono. Solo para adultos.',
}

/** La partida se conserva al cambiar de pestaña dentro de la web. */
let game: PreviaGame | null = null

export const previa: Tool = {
  id: 'previa',
  name: 'La Previa',
  emoji: '🍻',
  title: 'La Previa',
  description: 'Cartas con retos, duelos, votaciones y reglas para todo el grupo, con los nombres de ustedes. Con tragos o sin alcohol.',
  mount(root) {
    const s = load('previa.ajustes', { mode: 'puntos' as Mode, level: 1 as Level, total: 30 })
    const persist = () => save('previa.ajustes', s)
    let screen: GameScreen | null = null

    const modeHint = h('p', { class: 'hint' })
    const levelHint = h('p', { class: 'hint' })
    const startBtn = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => begin() }, '🍻 Nueva partida')
    const resumeBtn = h('button', { type: 'button', class: 'btn btn-xl', onclick: () => open() })
    const stage = h(
      'section',
      { class: 'card stage' },
      h(
        'ul',
        { class: 'how-to' },
        h('li', null, h('span', { 'aria-hidden': 'true' }, '🃏'), 'Lean la carta en voz alta y cúmplanla.'),
        h('li', null, h('span', { 'aria-hidden': 'true' }, '📜'), 'Las reglas nuevas duran 2 rondas.'),
        h('li', null, h('span', { 'aria-hidden': 'true' }, '🙅'), 'Nadie está obligado: «Saltar» cambia la carta sin castigo.'),
      ),
      startBtn,
      resumeBtn,
    )
    const players = playersCard('👥 Jugadores', 'Uno por línea, mínimo 2 (con 3 o más hay votaciones). Es la misma lista de los demás juegos.')
    const mode = segmented<Mode>(
      'Cómo se juega',
      [
        { value: 'puntos', label: '🥤 Sin alcohol' },
        { value: 'tragos', label: '🍺 Con tragos' },
      ],
      s.mode,
      (v) => ((s.mode = v), persist(), sync()),
    )
    const level = segmented<Level>(
      'Nivel',
      [
        { value: 1, label: '😇 Tranquilo' },
        { value: 2, label: '🎉 Fiesta' },
        { value: 3, label: '🌶️ Picante' },
      ],
      s.level,
      (v) => ((s.level = v), persist(), sync()),
    )
    const total = segmented(
      'Cartas',
      [
        { value: 15, label: 'Corta (15)' },
        { value: 30, label: 'Normal (30)' },
        { value: 50, label: 'Larga (50)' },
      ],
      s.total,
      (v) => ((s.total = v), persist()),
    )
    root.append(
      h(
        'div',
        { class: 'tool' },
        stage,
        h(
          'div',
          { class: 'side' },
          players.el,
          h(
            'section',
            { class: 'card stack' },
            h('h2', null, '⚙️ Opciones'),
            group('Cómo se juega', mode.el, modeHint),
            group('Nivel', level.el, levelHint),
            group('Duración', total.el),
          ),
        ),
      ),
    )
    sync()

    function sync() {
      modeHint.textContent =
        s.mode === 'tragos'
          ? 'Solo mayores de 18. Un trago es un sorbo, no un vaso. Cada 10 cartas hay pausa de agua. Si vas a manejar, juega sin alcohol.'
          : 'En vez de beber se suman puntos: quien termine con más cumple un castigo final.'
      levelHint.textContent = LEVEL_HINT[s.level]
      resumeBtn.hidden = !game
      if (game) resumeBtn.textContent = `▶️ Continuar (${game.played + 1} de ${game.total})`
    }

    function begin() {
      if (screen) return
      const names = players.names()
      if (names.length < 2) {
        players.focus()
        return toast('Escribe al menos 2 jugadores, uno por línea')
      }
      const deal = () => {
        game = new PreviaGame(names, s.mode, s.level, s.total)
        open()
      }
      if ((s.mode === 'puntos' && s.level < 3) || load('previa.adultos', false)) return deal()
      showResult({
        emoji: '🔞',
        kicker: 'Antes de empezar',
        title: 'Solo para mayores de 18',
        detail:
          s.mode === 'tragos'
            ? 'Tomen con calma, coman algo y no manejen después. Cualquiera puede saltar una carta o jugar con agua.'
            : 'Este nivel tiene preguntas y retos para adultos. Cualquiera puede saltar una carta.',
        actions: [{ label: 'Volver' }, { label: 'Todos somos mayores de 18', primary: true, onClick: () => (save('previa.adultos', true), deal()) }],
      })
    }

    function open() {
      if (!game || screen) return
      screen = openGameScreen({ label: 'La Previa', onExit: close })
      pop()
      paint()
    }

    function close() {
      screen?.close()
      screen = null
      sync()
    }

    function paint() {
      if (!screen || !game) return
      const g = game
      const dealt = g.current
      if (!dealt) return paintEnd(g)
      const kind = KINDS[dealt.card.kind]
      const next = h('button', { type: 'button', class: 'btn btn-xl game-next', onclick: () => (g.next(), pop(), vibrate(20), paint()) }, 'Siguiente')
      screen.tone(kind.color, inkFor(kind.color))
      screen.show(
        'previa',
        h('div', { class: 'game-top' }, h('span', null, `${g.played + 1} / ${g.total}`)),
        g.ended.length > 0 && h('p', { class: 'rule-ended' }, `✅ Ya no vale: ${g.ended.map((r) => r.text).join(' · ')}`),
        h(
          'div',
          { class: 'game-card', 'aria-live': 'polite' },
          h('p', { class: 'game-kind' }, h('span', { 'aria-hidden': 'true' }, kind.emoji), ' ', kind.name),
          h('p', { class: dealt.text.length > 110 ? 'game-text long' : 'game-text' }, dealt.text),
          dealt.card.help && helpBox(dealt.card.help, dealt.help!, (text) => (dealt.help = text)),
        ),
        g.rules.length > 0 &&
          h(
            'ul',
            { class: 'game-rules', 'aria-label': 'Reglas activas' },
            g.rules.map((r) => h('li', null, `📜 ${r.text} `, h('small', null, r.left === 1 ? '(última carta)' : `(${r.left} cartas más)`))),
          ),
        g.mode === 'puntos' &&
          h(
            'div',
            { class: 'game-marks' },
            h('p', { class: 'game-small' }, `¿Quién suma ${dealt.card.n}?`),
            h(
              'div',
              { class: 'chips' },
              g.players.map((p) => {
                const mark = h('button', { type: 'button', class: 'mark', 'aria-pressed': 'false', onclick: () => mark.setAttribute('aria-pressed', String(g.toggle(p))) }, p)
                return mark
              }),
            ),
          ),
        h('div', { class: 'game-actions' }, h('button', { type: 'button', class: 'btn game-skip', onclick: () => (g.skip(), skipped(), paint()) }, 'Saltar'), next),
      )
      next.focus({ preventScroll: true })
    }

    function paintEnd(g: PreviaGame) {
      game = null
      const ranking = g.ranking()
      const top = ranking[0].points
      const losers = top > 0 ? ranking.filter((r) => r.points === top).map((r) => r.name) : []
      const dare = pick(FINAL_DARES)
      const dareHelp = helpFor(dare)
      screen!.tone(null)
      screen!.show(
        'previa end',
        h('p', { class: 'game-big' }, '🎉 ¡Fin de la partida!'),
        g.mode === 'tragos'
          ? h('p', { class: 'game-small' }, 'Un vaso de agua para todos y nadie maneja. ¡Salud!')
          : [
              h('ol', { class: 'scoreboard' }, ranking.map((r) => h('li', null, h('span', null, r.name), h('strong', null, String(r.points))))),
              losers.length
                ? h('p', { class: 'final-dare' }, h('strong', null, `Castigo final para ${losers.join(' y ')}: `), dare)
                : h('p', { class: 'game-small' }, 'Nadie sumó puntos: ¡se salvaron todos!'),
              losers.length > 0 && dareHelp && helpBox(dareHelp),
            ],
        h(
          'div',
          { class: 'game-actions' },
          h('button', { type: 'button', class: 'btn', onclick: close }, 'Salir'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => ((game = new PreviaGame(g.players, s.mode, s.level, s.total)), paint()) }, 'Jugar otra vez'),
        ),
      )
      fanfare()
      confetti()
    }

    return {
      primary: () => begin(),
      destroy: () => {
        screen?.close()
        screen = null
      },
    }
  },
}
