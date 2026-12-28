import { h } from '../ui/dom'
import { helpBox } from '../ui/helpBox'
import { playersCard } from '../ui/players'
import { group, segmented, toggle } from '../ui/controls'
import { openGameScreen, vibrate, type GameScreen } from '../ui/gameScreen'
import { DRINKS_NOTICE, adultsOnly } from '../ui/adults'
import { listEditor } from '../ui/listEditor'
import { timerBox } from '../ui/timerBox'
import { fanfare, pop, skipped } from '../ui/sound'
import { confetti } from '../ui/confetti'
import { toast } from '../ui/toast'
import { load, save } from '../lib/storage'
import { seenStore } from '../lib/seen'
import { secondsIn } from '../lib/seconds'
import { pick } from '../lib/random'
import { inkFor } from '../lib/colors'
import { PreviaGame, type Mode, type Rule } from '../lib/previa'
import { CARDS, FINAL_DARES, KINDS, NEW_YEAR, customCard, type Card, type Level } from '../data/previa'
import { helpFor } from '../data/ayudas'
import type { Tool } from './types'

const LEVEL_HINT: Record<Level, string> = {
  1: 'Para romper el hielo, apto para cualquier grupo.',
  2: 'Más atrevido: secretos, bailes y vergüenza ajena.',
  3: 'Coqueteo y preguntas subidas de tono. Solo para adultos.',
}

/** Para qué sirven las reglas y cómo se juega con ellas, según el modo y cuántos son. */
function explainRules(mode: Mode, players: number): HTMLElement[] {
  const drinks = mode === 'tragos'
  const cost = drinks ? 'toma 1 trago' : 'suma 1 punto'
  const count = players >= 2 ? `Con ustedes ${players} son ${players * 2} cartas.` : 'Con 4 jugadores son 8 cartas.'
  return [
    h('h3', null, '¿Para qué sirven?'),
    h('p', null, 'Las demás cartas se cumplen y se acaban. Una regla, en cambio, sigue valiendo mientras juegan otras cartas: todos tienen que cuidarse de no romperla y estar atentos a quien se equivoque.'),
    h('h3', null, '¿Cómo se juega?'),
    h(
      'ol',
      null,
      h('li', null, h('strong', null, 'Sale una carta naranja'), ' de «📜 Regla nueva». Léanla en voz alta para todos.'),
      h('li', null, h('strong', null, 'Toquen «Siguiente»'), ' y la regla queda activa. Si no les gusta, toquen «Saltar» y no se activa.'),
      h('li', null, h('strong', null, 'Sigan jugando normal.'), ' La regla se ve abajo en cada carta, con las cartas que le quedan.'),
      h(
        'li',
        null,
        h('strong', null, 'Si alguien la rompe,'),
        drinks ? ' el primero que lo note lo avisa y esa persona toma lo que dice la regla.' : ' toquen «🚨 Alguien la rompió» y elijan su nombre: se le suman los puntos.',
        ' Puede pasar las veces que sea.',
      ),
      h('li', null, h('strong', null, 'Dura 2 rondas'), ` (2 cartas por jugador). ${count} Al terminar, sale «✅ Ya no vale».`),
    ),
    h('h3', null, 'Ejemplo'),
    h('p', null, `Sale «Nadie puede decir la palabra “no”. Quien la diga, ${cost}». Tres cartas después, a Ana le preguntan si tiene frío y contesta «no»: Ana ${cost}, aunque no sea su turno.`),
  ]
}

/** La partida se conserva al cambiar de pestaña dentro de la web. */
let game: PreviaGame | null = null

export const previa: Tool = {
  id: 'previa',
  name: 'La Previa',
  emoji: '🍻',
  title: 'La Previa',
  description: 'Cartas con retos, duelos, votaciones y reglas para todo el grupo, con los nombres de ustedes. Con tragos o sin alcohol.',
  mount(root, params) {
    const defaults = { mode: 'puntos' as Mode, level: 1 as Level, total: 30, rules: true, newYear: false }
    // Quien ya jugó tiene ajustes guardados sin las opciones nuevas.
    const s = { ...defaults, ...load<Partial<typeof defaults>>('previa.ajustes', {}) }
    const persist = () => save('previa.ajustes', s)
    let screen: GameScreen | null = null
    // Las cartas vistas se guardan entre partidas para que salgan primero las nuevas.
    const store = seenStore('previa.vistas')
    const seen = new Set<Card>([...CARDS, ...NEW_YEAR].filter((c) => store.set.has(c.text)))
    const newGame = (names: readonly string[]) => (game = new PreviaGame(names, s.mode, s.level, s.total, s.rules, seen, { custom: mine.items().map(customCard), theme: s.newYear ? NEW_YEAR : [] }))

    const rulesTip = h('li', null, h('span', { 'aria-hidden': 'true' }, '📜'), 'Las cartas de «Regla nueva» siguen valiendo mientras salen otras cartas.')
    const rulesHelp = h('div', { class: 'rules-help' })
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
        rulesTip,
        h('li', null, h('span', { 'aria-hidden': 'true' }, '🙅'), 'Nadie está obligado: «Saltar» cambia la carta sin castigo.'),
      ),
      startBtn,
      resumeBtn,
    )
    const players = playersCard('👥 Jugadores', 'Uno por línea, mínimo 2 (con 3 o más hay votaciones). Es la misma lista de los demás juegos.', () => sync())
    const mine = listEditor({
      route: 'previa',
      storageKey: 'previa.lista',
      label: '✍️ Sus propias cartas',
      placeholder: 'Una carta por línea\nJUGADOR imita a OTRO\nJUGADOR baila 20 segundos\n…',
      defaults: [],
      noun: ['carta', 'cartas'],
      params,
    })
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
            h(
              'div',
              { class: 'group' },
              toggle('📜 Jugar con reglas', s.rules, (v) => ((s.rules = v), persist(), sync()), 'Cartas que siguen valiendo por varios turnos. Si lo apagas, no sale ninguna.'),
              h('details', { class: 'rules-details' }, h('summary', null, '¿Cómo se juega con reglas?'), rulesHelp),
            ),
            group('Nivel', level.el, levelHint),
            group('Duración', total.el),
            toggle('🎆 Especial Año Nuevo', s.newYear, (v) => ((s.newYear = v), persist()), `Mezcla ${NEW_YEAR.length} cartas de fin de año con las demás.`),
          ),
          h(
            'div',
            { class: 'stack' },
            mine.el,
            h('p', { class: 'hint' }, 'Se mezclan en la próxima partida. Escribe JUGADOR para que salga el nombre de quien tiene el turno y OTRO para alguien al azar. Salen todas, hasta llenar la mitad de la partida.'),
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
      rulesTip.hidden = !s.rules
      rulesHelp.replaceChildren(...explainRules(s.mode, players.names().length))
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
        newGame(names)
        open()
      }
      if (s.mode === 'puntos' && s.level < 3) return deal()
      adultsOnly(s.mode === 'tragos' ? DRINKS_NOTICE : 'Este nivel tiene preguntas y retos para adultos. Cualquiera puede saltar una carta.', deal)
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
      store.set.clear()
      seen.forEach((c) => store.set.add(c.text))
      store.save()
      const dealt = g.current
      if (!dealt) return paintEnd(g)
      const kind = KINDS[dealt.card.kind]
      const seconds = secondsIn(dealt.text)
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
          dealt.card.rounds &&
            h(
              'div',
              { class: 'help-box' },
              h('p', { class: 'help-title' }, `📌 Al tocar «Siguiente» queda activa durante ${g.ruleLength(dealt.card.rounds)} cartas`),
              h('p', null, 'Vale para todos mientras siguen jugando las demás cartas. La verán abajo para no olvidarla.'),
            ),
          seconds && timerBox(seconds),
          dealt.card.help && helpBox(dealt.card.help, dealt.help!, (text) => (dealt.help = text)),
        ),
        g.rules.length > 0 &&
          h(
            'section',
            { class: 'game-rules-box' },
            h('p', { class: 'help-title' }, g.rules.length === 1 ? '📜 Regla activa: también vale ahora' : '📜 Reglas activas: también valen ahora'),
            h('ul', { class: 'game-rules' }, g.rules.map((r) => ruleItem(g, r))),
          ),
        g.mode === 'puntos' &&
          !dealt.card.rounds &&
          h(
            'div',
            { class: 'game-marks' },
            h('p', { class: 'game-small' }, `Por esta carta, ¿quién suma ${dealt.card.n}?`),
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

    /** Una regla activa; por puntos, también se marca aquí a quien la rompe. */
    function ruleItem(g: PreviaGame, r: Rule) {
      const left = h('small', null, r.left === 1 ? 'Termina con esta carta' : `Quedan ${r.left} cartas`)
      if (g.mode === 'tragos') return h('li', null, r.text, ' ', left)
      const names = h(
        'div',
        { class: 'chips', hidden: true },
        g.players.map((p) =>
          h(
            'button',
            {
              type: 'button',
              class: 'mark',
              onclick: () => {
                g.add(p, r.n)
                names.hidden = true
                broke.setAttribute('aria-expanded', 'false')
                toast(`${p} suma ${r.n} por romper la regla`, { label: 'Deshacer', onClick: () => g.add(p, -r.n) })
              },
            },
            p,
          ),
        ),
      )
      const broke = h(
        'button',
        {
          type: 'button',
          class: 'help-btn',
          'aria-expanded': 'false',
          onclick: () => {
            names.hidden = !names.hidden
            broke.setAttribute('aria-expanded', String(!names.hidden))
          },
        },
        '🚨 Alguien la rompió',
      )
      return h('li', null, r.text, ' ', left, h('div', { class: 'rule-break' }, broke, names))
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
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => (newGame(g.players), paint()) }, 'Jugar otra vez'),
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
