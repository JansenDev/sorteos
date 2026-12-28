import { h } from '../ui/dom'
import { listEditor } from '../ui/listEditor'
import { playersCard } from '../ui/players'
import { chip, group, segmented, stepper } from '../ui/controls'
import { openGameScreen, vibrate, type GameScreen } from '../ui/gameScreen'
import { startTilt } from '../ui/tiltSensor'
import { beep, buzzer, correct, fanfare, pop, skipped } from '../ui/sound'
import { confetti } from '../ui/confetti'
import { toast } from '../ui/toast'
import { load, save } from '../lib/storage'
import { seenStore } from '../lib/seen'
import { Deck } from '../lib/deck'
import { TiltDetector, screenTilt, uprightRotation, type Gesture, type Up } from '../lib/tilt'
import { CATEGORIES, ofKind, type WordKind } from '../data/charadas'
import { TEAMS } from './equipos'
import type { Tool } from './types'

type Score = 'libre' | 'jugador' | 'equipos'
type Outcome = Gesture | 'tiempo'
const KIND_HINT: Record<WordKind, string> = {
  mixtas: 'De una o de varias palabras.',
  simples: 'De una sola palabra, como «Jirafa».',
  compuestas: 'De dos o más palabras, como «Oso polar».',
}
interface Played {
  word: string
  outcome: Outcome
}

const MINE = 'propias'
const ICON: Record<Outcome, string> = { acierto: '✅', paso: '⏭️', tiempo: '⏰' }

export const charadas: Tool = {
  id: 'charadas',
  name: 'Charadas',
  emoji: '🎭',
  title: 'Charadas en la frente',
  description: 'Ponte el celular en la frente: tus amigos actúan o dan pistas y tú adivinas. Inclínalo hacia abajo si acertaste o hacia arriba para pasar.',
  mount(root, params) {
    const defaults = { cats: ['peliculas', 'animales'], kind: 'mixtas' as WordKind, seconds: 60, score: 'libre' as Score, teams: 2, turn: 0 }
    // Quien ya jugó tiene ajustes guardados sin las opciones nuevas.
    const s = { ...defaults, ...load<Partial<typeof defaults>>('charadas.ajustes', {}) }
    const persist = () => save('charadas.ajustes', s)
    let points = load<Record<string, number>>('charadas.marcador', {})
    const seen = seenStore('charadas.vistas')
    let stopRound: (() => void) | null = null
    let destroyed = false
    let starting = false
    let ready = false

    // ---------- Preparación ----------
    const kindHint = h('p', { class: 'hint' })
    const turnText = h('p', { class: 'turn-text' })
    const result = h('div', { class: 'round-result', 'aria-live': 'polite' }, intro())
    const startBtn = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => void start() }, '🎭 Empezar')
    const board = h('ol', { class: 'scoreboard' })
    const resetBtn = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => reset() }, '🧹 Reiniciar marcador')
    const boardBox = h('div', { class: 'board-box' }, board, resetBtn)
    const stage = h('section', { class: 'card stage' }, result, turnText, startBtn, boardBox)

    if (params.has('l')) {
      s.cats = [MINE]
      persist()
    }
    const mine = listEditor({
      route: 'charadas',
      storageKey: 'charadas.lista',
      label: '✍️ Mis palabras',
      placeholder: 'Una palabra por línea\nLa abuela\nEl jefe\n…',
      defaults: [],
      noun: ['palabra', 'palabras'],
      params,
      onChange: () => paintCount(),
    })
    const catChips = [...CATEGORIES, { id: MINE, name: '✍️ Mis palabras' }].map((c) => {
      const el = chip(c.name, () => {
        s.cats = s.cats.includes(c.id) ? s.cats.filter((id) => id !== c.id) : [...s.cats, c.id]
        persist()
        sync()
      })
      return { id: c.id, el }
    })
    const kind = segmented<WordKind>(
      'Tipo de palabras',
      [
        { value: 'mixtas', label: 'Mixtas' },
        { value: 'simples', label: 'Simples' },
        { value: 'compuestas', label: 'Compuestas' },
      ],
      s.kind,
      (v) => ((s.kind = v), persist(), sync()),
    )
    const players = playersCard('👥 Jugadores', 'Uno por línea. Es la misma lista de los demás juegos.', () => sync())
    const seconds = segmented(
      'Tiempo por turno',
      [60, 90, 120].map((v) => ({ value: v, label: `${v} s` })),
      s.seconds,
      (v) => ((s.seconds = v), persist()),
    )
    const score = segmented<Score>(
      'Marcador',
      [
        { value: 'libre', label: 'Sin marcador' },
        { value: 'jugador', label: 'Por jugador' },
        { value: 'equipos', label: 'Por equipos' },
      ],
      s.score,
      (v) => ((s.score = v), (s.turn = 0), persist(), sync()),
    )
    const teams = stepper('Número de equipos', { min: 2, max: 6, value: s.teams, onChange: (v) => ((s.teams = v), (s.turn = 0), persist(), sync()) })

    root.append(
      h(
        'div',
        { class: 'tool' },
        stage,
        h(
          'div',
          { class: 'side' },
          h(
            'section',
            { class: 'card' },
            h('h2', null, '📦 Categorías'),
            h('p', { class: 'hint chips-hint' }, 'Elige una o varias: se mezclan.'),
            h('div', { class: 'chips' }, catChips.map((c) => c.el)),
          ),
          h('section', { class: 'card stack' }, h('h2', null, '⚙️ Opciones'), group('Tipo de palabras', kind.el, kindHint), group('Tiempo por turno', seconds.el), group('Marcador', score.el), teams.el),
          players.el,
          mine.el,
        ),
      ),
    )
    ready = true
    sync()

    function intro() {
      return h(
        'ul',
        { class: 'how-to' },
        h('li', null, h('span', { 'aria-hidden': 'true' }, '📱'), 'Celular acostado en la frente, con la pantalla hacia tus amigos.'),
        h('li', null, h('span', { 'aria-hidden': 'true' }, '👇'), h('strong', null, 'Abajo'), ' (pantalla al piso): acertaste.'),
        h('li', null, h('span', { 'aria-hidden': 'true' }, '👆'), h('strong', null, 'Arriba'), ' (pantalla al techo): pasas.'),
      )
    }

    /** Quiénes suman puntos, en orden de turno. */
    function sides(): string[] {
      if (s.score === 'jugador') return players.names()
      if (s.score === 'equipos') return TEAMS.slice(0, s.teams).map((t) => `Equipo ${t.name}`)
      return []
    }
    function currentSide(): string | null {
      const list = sides()
      return list.length ? list[s.turn % list.length] : null
    }
    /** Palabras de las categorías elegidas, sin repetir y del tipo elegido. */
    function wordList(): string[] {
      const all = CATEGORIES.filter((c) => s.cats.includes(c.id)).flatMap((c) => c.words)
      return [...new Set(ofKind([...all, ...(s.cats.includes(MINE) ? mine.items() : [])], s.kind))]
    }
    function paintCount() {
      if (!ready) return
      const n = wordList().length
      kindHint.textContent = `${KIND_HINT[s.kind]} ${n} ${n === 1 ? 'disponible' : 'disponibles'} con tus categorías.`
    }
    function sync() {
      paintCount()
      catChips.forEach((c) => c.el.setAttribute('aria-pressed', String(s.cats.includes(c.id))))
      teams.el.hidden = s.score !== 'equipos'
      players.el.hidden = s.score !== 'jugador'
      const side = currentSide()
      turnText.hidden = !side
      turnText.replaceChildren('Le toca a ', h('strong', null, side ?? ''))
      const list = sides()
      boardBox.hidden = !list.length
      board.replaceChildren(
        ...list
          .map((name) => ({ name, n: points[name] ?? 0 }))
          .sort((a, b) => b.n - a.n)
          .map(({ name, n }) => h('li', null, h('span', null, name), h('strong', null, String(n)))),
      )
    }
    function reset() {
      const before = { points, turn: s.turn }
      points = {}
      s.turn = 0
      save('charadas.marcador', points)
      persist()
      sync()
      toast('Marcador en cero', {
        label: 'Deshacer',
        onClick: () => {
          points = before.points
          s.turn = before.turn
          save('charadas.marcador', points)
          persist()
          sync()
        },
      })
    }

    // ---------- Ronda ----------
    async function start() {
      if (stopRound || starting) return
      const words = wordList()
      if (!words.length) {
        if (!s.cats.length) return toast('Elige al menos una categoría')
        const some = s.cats.some((id) => id !== MINE) || mine.items().length > 0
        if (some) return toast(`No hay palabras ${s.kind} en lo que elegiste: prueba con «Mixtas»`)
        mine.focus()
        return toast('Escribe tus palabras, una por línea')
      }
      if (s.score === 'jugador' && !players.names().length) {
        players.focus()
        return toast('Escribe los jugadores, uno por línea')
      }
      starting = true
      pop() // Dentro del toque, para que el navegador deje sonar lo demás.
      let onMove: (up: Up) => void = () => {}
      const pending = startTilt((up) => onMove(up))
      const side = currentSide()
      const screen = openGameScreen({ label: 'Charadas', landscape: true, onExit: () => cancel() })
      let cancelled = false
      let round: Round | null = null
      const cancel = () => {
        cancelled = true
        round?.stop()
        screen.close()
        seen.save()
        stopRound = null
        if (!destroyed) startBtn.focus({ preventScroll: true })
      }
      stopRound = cancel
      screen.show('center', h('p', { class: 'game-big' }, 'Preparando…'))
      const sensor = await pending
      starting = false
      if (cancelled) return sensor.stop()
      round = playRound({
        screen,
        deck: new Deck(words, seen.set),
        seconds: s.seconds,
        side,
        sensor: sensor.state === 'listo',
        note: sensor.state === 'denegado' ? 'Sin permiso para el sensor: se juega tocando la pantalla.' : null,
        onStop: sensor.stop,
        onFinish: (played) => {
          cancel()
          finish(played, side)
        },
      })
      onMove = round.move
    }

    function finish(played: Played[], side: string | null) {
      const hits = () => played.filter((p) => p.outcome === 'acierto').length
      const add = (n: number) => {
        if (!side) return
        points[side] = (points[side] ?? 0) + n
        save('charadas.marcador', points)
      }
      add(hits())
      if (side) {
        s.turn = (s.turn + 1) % sides().length
        persist()
      }
      const title = h('p', { class: 'round-score' })
      const paint = () => title.replaceChildren(h('strong', null, String(hits())), hits() === 1 ? ' acierto' : ' aciertos', side ? ` · ${side}` : '')
      paint()
      result.replaceChildren(
        title,
        h(
          'ul',
          { class: 'round-words' },
          played.map((p) => {
            const original: Outcome = p.outcome === 'acierto' ? 'paso' : p.outcome
            const icon = h('span', { 'aria-hidden': 'true' }, ICON[p.outcome])
            const btn = h(
              'button',
              {
                type: 'button',
                'aria-pressed': String(p.outcome === 'acierto'),
                onclick: () => {
                  const hit = p.outcome === 'acierto'
                  p.outcome = hit ? original : 'acierto'
                  icon.textContent = ICON[p.outcome]
                  btn.setAttribute('aria-pressed', String(!hit))
                  add(hit ? -1 : 1)
                  paint()
                  sync()
                },
              },
              icon,
              p.word,
            )
            return h('li', null, btn)
          }),
        ),
        h('p', { class: 'hint' }, '¿Se marcó mal alguna? Tócala para corregirla.'),
      )
      startBtn.textContent = '▶️ Siguiente turno'
      sync()
      window.scrollTo({ top: 0 })
      if (hits()) {
        fanfare()
        confetti()
      }
    }

    return {
      primary: () => void start(),
      destroy: () => {
        destroyed = true
        stopRound?.()
      },
    }
  },
}

interface Round {
  move(up: Up): void
  stop(): void
}

function playRound(o: {
  screen: GameScreen
  deck: Deck<string>
  seconds: number
  side: string | null
  sensor: boolean
  note: string | null
  onStop: () => void
  onFinish: (played: Played[]) => void
}): Round {
  const { screen } = o
  const detector = new TiltDetector()
  const played: Played[] = []
  let phase: 'colocar' | 'cuenta' | 'juego' | 'fin' = 'colocar'
  let word = ''
  let steadySince = 0
  let left = o.seconds * 1000
  let lastSecond = o.seconds
  let lastTime = 0
  let interval = 0
  let countdown = 0
  // Tras cada gesto se ve el color un momento; con sensor, hasta volver a la posición vertical.
  let flashUntil = 0
  let flashing = false

  const clock = h('span', { class: 'game-clock', role: 'timer' })
  const count = h('span', { class: 'game-count' })

  const onKey = (e: KeyboardEvent) => {
    if (phase !== 'juego' || e.repeat) return
    if (e.key === 'ArrowDown') answer('acierto')
    else if (e.key === 'ArrowUp') answer('paso')
    else return
    e.preventDefault()
  }
  document.addEventListener('keydown', onKey)

  screen.show(
    'center',
    o.side && h('p', { class: 'game-small' }, `Le toca a ${o.side}`),
    h('p', { class: 'game-big' }, o.sensor ? 'Ponte el celular en la frente' : 'Muestra la pantalla a quien da las pistas'),
    h(
      'p',
      { class: 'game-small' },
      o.note ?? (o.sensor ? 'Acostado y con la pantalla hacia tus amigos. Empieza solo al dejarlo quieto.' : 'Quien adivina no mira. Toca los botones o usa las flechas ↓ (acierto) y ↑ (pasar).'),
    ),
    h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => phase === 'colocar' && startCountdown() }, 'Empezar ya'),
  )

  function startCountdown() {
    phase = 'cuenta'
    let n = 3
    const step = () => {
      if (n === 0) return startPlay()
      screen.show('center', h('p', { class: 'game-count-down', 'aria-live': 'assertive' }, String(n)))
      beep()
      vibrate(40)
      n--
      countdown = window.setTimeout(step, 1000)
    }
    step()
  }

  function startPlay() {
    phase = 'juego'
    beep(true)
    lastTime = performance.now()
    nextWord()
    interval = window.setInterval(update, 50)
  }

  function nextWord() {
    flashing = false
    word = o.deck.draw()
    const parts = word.split(/\s+/)
    screen.tone(null)
    count.textContent = `✅ ${played.filter((p) => p.outcome === 'acierto').length}`
    screen.show(
      'round',
      h('div', { class: 'game-top' }, clock, count),
      h('p', { class: 'game-word', style: { '--len': String(Math.max(4, ...parts.map((p) => p.length))), '--lines': String(Math.min(4, parts.length)) } }, word),
      o.sensor
        ? h('p', { class: 'game-small' }, '👇 Acierto · 👆 Pasar')
        : h(
            'div',
            { class: 'game-taps' },
            h('button', { type: 'button', class: 'tap pass', onclick: () => answer('paso') }, '⏭️ Pasar'),
            h('button', { type: 'button', class: 'tap hit', onclick: () => answer('acierto') }, '✅ Acierto'),
          ),
    )
  }

  function answer(outcome: Gesture) {
    if (phase !== 'juego' || flashing) return
    played.push({ word, outcome })
    flashing = true
    flashUntil = performance.now() + 550
    const hit = outcome === 'acierto'
    if (hit) correct()
    else skipped()
    vibrate(hit ? 90 : [40, 50, 40])
    screen.tone(hit ? '#06d6a0' : '#ff8c42', '#1c1838')
    screen.show('center', h('p', { class: 'game-word', style: { '--len': '9', '--lines': '1' } }, hit ? '¡Correcto!' : 'Paso'))
  }

  function update() {
    const now = performance.now()
    // En segundo plano (una llamada, por ejemplo) el tiempo no corre.
    if (!document.hidden) left -= Math.min(now - lastTime, 1000)
    lastTime = now
    if (left <= 0) return end()
    const second = Math.ceil(left / 1000)
    clock.textContent = String(second)
    clock.classList.toggle('hurry', second <= 10)
    if (second !== lastSecond) {
      lastSecond = second
      if (second <= 5) beep()
    }
    if (flashing && now >= flashUntil && (!o.sensor || detector.armed)) nextWord()
  }

  function end() {
    phase = 'fin'
    clearInterval(interval)
    if (!flashing) played.push({ word, outcome: 'tiempo' })
    buzzer()
    vibrate([200, 80, 200])
    screen.tone('#7b2cbf', '#ffffff')
    const hits = played.filter((p) => p.outcome === 'acierto').length
    const see = h('button', { type: 'button', class: 'btn btn-xl game-next', onclick: () => o.onFinish(played) }, 'Ver resultado')
    screen.show('center', h('p', { class: 'game-big' }, '⏰ ¡Tiempo!'), h('p', { class: 'game-big' }, `${hits} ${hits === 1 ? 'acierto' : 'aciertos'}`), see)
    see.focus()
  }

  return {
    move(up) {
      const turn = uprightRotation(up)
      // Si el sistema ya giró la página, no hace falta girar nada.
      if (turn !== null) screen.rotate(innerHeight > innerWidth ? turn : 0)
      const tilt = screenTilt(up)
      if (phase === 'colocar') {
        const inPlace = Math.abs(tilt) < 22 && Math.abs(up.x) > 0.8
        const now = performance.now()
        if (!inPlace) steadySince = 0
        else if (!steadySince) steadySince = now
        else if (now - steadySince > 900) startCountdown()
      } else if (phase === 'juego') {
        const gesture = detector.feed(tilt)
        if (gesture) answer(gesture)
      }
    },
    stop() {
      clearInterval(interval)
      clearTimeout(countdown)
      document.removeEventListener('keydown', onKey)
      o.onStop()
    },
  }
}
