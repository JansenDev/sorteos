import { h } from '../ui/dom'
import { Wheel } from '../ui/wheel'
import { listEditor } from '../ui/listEditor'
import { timerBox } from '../ui/timerBox'
import { adultsOnly } from '../ui/adults'
import { helpBox } from '../ui/helpBox'
import { playersCard } from '../ui/players'
import { History } from '../ui/history'
import { chip, labeled, segmented, toggle } from '../ui/controls'
import { showResult } from '../ui/dialog'
import { confetti } from '../ui/confetti'
import { fanfare, tick } from '../ui/sound'
import { toast } from '../ui/toast'
import { reducedMotion } from '../ui/motion'
import { load, save } from '../lib/storage'
import { nameKey, restoreNames } from '../lib/list'
import { ALPHABET, letterRange } from '../lib/letters'
import { secondsIn } from '../lib/seconds'
import { pick, randomFloat, randomInt } from '../lib/random'
import type { HelpId } from '../data/ayudas'
import type { ToolHandle } from './types'

export interface Pack {
  name: string
  items: readonly string[]
}

export interface WheelToolConfig {
  route: string
  defaults: readonly string[]
  label: string
  placeholder: string
  noun: [string, string]
  kicker: string
  emoji: string
  button: string
  removeLabel: string
  autoRemoveLabel: string
  packs?: readonly Pack[]
  /** Listas solo para mayores de 18: piden confirmarlo antes de cargarse. */
  adultPacks?: readonly Pack[]
  isAdult?: (item: string) => boolean
  /** Explicación de cómo se juega lo que salga. */
  explain?: (item: string) => string | null
  /** Tarjeta para rellenar la lista con letras de la A a la Z. */
  letters?: boolean
  /** Lista opcional de jugadores: también se sortea a quién le toca. */
  players?: boolean
  /** Material para cumplir lo que salga (un trabalenguas, un chiste…). */
  helpFor?: (item: string) => HelpId | null
}

const ADULT_NOTICE = 'Retos y preguntas subidos de tono. Todo es voluntario: cualquiera puede decir que no y girar otra vez.'

type Duration = 'corta' | 'normal' | 'larga'
const DURATIONS: Record<Duration, number> = { corta: 3200, normal: 5500, larga: 9000 }

export function mountWheelTool(root: HTMLElement, params: URLSearchParams, cfg: WheelToolConfig): ToolHandle {
  const settings = load(`${cfg.route}.ajustes`, { autoRemove: false, duration: 'normal' as Duration })
  if (!(settings.duration in DURATIONS)) settings.duration = 'normal'
  const persist = () => save(`${cfg.route}.ajustes`, settings)
  const history = new History(cfg.route)
  let destroyed = false

  const wheel = new Wheel({ hubLabel: 'GIRAR', onSpin: () => void spin(), onTick: tick, emptyLabel: 'Escribe las opciones' })
  const spinBtn = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => void spin() }, cfg.button)
  const last = h('p', { class: 'last-result', 'aria-live': 'polite' }, 'Toca la ruleta o el botón para girar.')
  const fullBtn = h(
    'button',
    { type: 'button', class: 'icon-btn', title: 'Pantalla completa', 'aria-label': 'Pantalla completa', onclick: () => toggleFull() },
    '⛶',
  )
  const stage = h('section', { class: 'card stage' }, h('div', { class: 'stage-tools' }, fullBtn), wheel.el, spinBtn, last)
  fullBtn.hidden = !document.fullscreenEnabled

  // Quienes ya salieron y se quitaron: se guardan para poder repetir el sorteo sin escribirlos otra vez.
  let out = load<string[]>(`${cfg.route}.salieron`, [])
  if (!Array.isArray(out)) out = []
  const outCount = h('h2', null)
  const outNames = h('p', { class: 'hint' })
  const outCard = h(
    'section',
    { class: 'card stack' },
    outCount,
    outNames,
    h('button', { type: 'button', class: 'btn btn-primary', onclick: () => restore() }, '↩️ Volver a poner a todos'),
    h('button', { type: 'button', class: 'btn btn-sm', onclick: () => !wheel.spinning && setOut([]) }, 'Olvidar esta lista'),
  )
  function setOut(list: string[]) {
    out = list
    save(`${cfg.route}.salieron`, out)
    outCard.hidden = !out.length
    outCount.textContent = `✅ Ya salieron (${out.length})`
    outNames.textContent = out.join(', ')
  }
  function restore() {
    if (wheel.spinning || !out.length) return
    editor.setItems(restoreNames(editor.items(), out))
    setOut([])
    last.textContent = 'Lista completa otra vez. ¡Listo para girar!'
    toast(`Lista completa: ${editor.items().length} ${cfg.noun[1]}`)
  }
  setOut(out)

  const packs = [...(cfg.packs ?? []), ...(cfg.adultPacks ?? [])]
  const packChips: HTMLButtonElement[] = []
  const editor = listEditor({
    route: cfg.route,
    storageKey: `${cfg.route}.lista`,
    label: cfg.label,
    placeholder: cfg.placeholder,
    defaults: cfg.defaults,
    noun: cfg.noun,
    params,
    onReplace: () => setOut([]),
    onChange: (items) => {
      wheel.setItems(items)
      markPack(items)
    },
  })

  const side = h('div', { class: 'side' }, outCard)
  if (cfg.packs) {
    cfg.packs.forEach((p) => packChips.push(chip(p.name, () => (editor.setItems(p.items), setOut([])))))
    side.append(h('section', { class: 'card' }, h('h2', null, '📦 Listas listas para jugar'), h('div', { class: 'chips' }, packChips)))
  }
  if (cfg.adultPacks) {
    const chips = cfg.adultPacks.map((p) =>
      chip(p.name, () => {
        if (wheel.spinning) return
        adultsOnly(ADULT_NOTICE, () => {
          if (destroyed || wheel.spinning) return
          editor.setItems(p.items)
          setOut([])
          toast(`Lista cargada: ${p.name}`)
        })
      }),
    )
    packChips.push(...chips)
    side.append(
      h('section', { class: 'card stack' }, h('h2', null, '🔞 Solo para adultos'), h('p', { class: 'hint' }, ADULT_NOTICE), h('div', { class: 'chips' }, chips)),
    )
  }
  if (cfg.letters) side.append(lettersCard())
  side.append(editor.el)

  const players = cfg.players
    ? playersCard('👥 Jugadores (opcional)', 'Si escribes nombres, también se sortea a quién le toca. Es la misma lista de los demás juegos.')
    : null
  if (players) side.append(players.el)

  const durationSeg = segmented(
    'Duración del giro',
    [
      { value: 'corta', label: 'Rápido' },
      { value: 'normal', label: 'Normal' },
      { value: 'larga', label: 'Con suspenso' },
    ],
    settings.duration,
    (v) => ((settings.duration = v), persist()),
  )
  side.append(
    h(
      'section',
      { class: 'card stack' },
      h('h2', null, '⚙️ Opciones'),
      toggle(cfg.autoRemoveLabel, settings.autoRemove, (v) => ((settings.autoRemove = v), persist()), 'Ideal para sacar varios ganadores seguidos.'),
      h('div', { class: 'group' }, h('span', { class: 'group-label' }, 'Duración del giro'), durationSeg.el),
    ),
    history.el,
  )

  root.append(h('div', { class: 'tool' }, stage, side))
  wheel.setItems(editor.items())
  markPack(editor.items())

  function lettersCard() {
    const select = (value: string) => {
      const el = h('select', { onchange: refresh }, ALPHABET.map((l) => h('option', { value: l }, l)))
      el.value = value
      return el
    }
    const fill = h('button', { type: 'button', class: 'btn', onclick: () => {
      if (wheel.spinning) return
      const previous = editor.items()
      const letters = letterRange(from.value, to.value)
      const previousOut = out
      editor.setItems(letters)
      setOut([])
      toast(`Lista rellenada con ${letters.length} letra${letters.length === 1 ? '' : 's'}`, { label: 'Deshacer', onClick: () => !wheel.spinning && (editor.setItems(previous), setOut(previousOut)) })
    } })
    const from = select('A')
    const to = select('Z')
    function refresh() {
      const n = letterRange(from.value, to.value).length
      fill.textContent = `Rellenar con ${n} letra${n === 1 ? '' : 's'}`
    }
    refresh()
    return h(
      'section',
      { class: 'card stack' },
      h('h2', null, '🔠 Rellenar con letras'),
      h('p', { class: 'hint' }, 'Pone una letra por línea, con la Ñ incluida. Reemplaza la lista que tengas.'),
      h('div', { class: 'row' }, labeled('Desde', from), labeled('Hasta', to)),
      fill,
    )
  }

  function markPack(items: string[]) {
    if (!packs.length) return
    const key = items.map(nameKey).join('\n')
    packs.forEach((p, i) => packChips[i]?.setAttribute('aria-pressed', String(p.items.map(nameKey).join('\n') === key)))
  }

  function toggleFull() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void stage.requestFullscreen?.().catch(() => toast('Tu navegador no permite pantalla completa'))
  }

  async function spin() {
    if (wheel.spinning) return
    const items = editor.items()
    if (items.length < 2 && out.length) {
      toast('Ya salieron casi todos', { label: 'Volver a poner a todos', onClick: restore })
      return
    }
    if (items.length < 2) {
      toast(items.length ? 'Agrega al menos otra opción para girar' : 'Escribe las opciones, una por línea')
      editor.focus()
      return
    }
    const index = randomInt(items.length)
    const ms = reducedMotion() ? 1200 : DURATIONS[settings.duration]
    const spins = Math.max(3, Math.round(ms / 800)) + randomInt(3)
    const offset = 0.15 + randomFloat() * 0.7
    editor.setLocked(true)
    spinBtn.disabled = true
    wheel.hub.disabled = true
    last.textContent = 'Girando…'
    await wheel.spin(index, ms, spins, offset)
    if (destroyed) return
    editor.setLocked(false)
    spinBtn.disabled = false
    wheel.hub.disabled = false

    const winner = items[index]
    const names = players?.names() ?? []
    const player = names.length ? pick(names) : null
    history.add(player ? `${player}: ${winner}` : winner)
    last.replaceChildren(player ? `Le toca a ${player}: ` : 'Salió: ', h('strong', null, winner))
    fanfare()
    confetti()

    const remove = () => setOut([...out, ...editor.removeName(winner)])
    const rest = items.filter((name) => nameKey(name) !== nameKey(winner))
    const finished = settings.autoRemove && rest.length < 2
    const again = finished
      ? { label: '↩️ Volver a poner a todos', primary: true, onClick: restore }
      : { label: 'Girar otra vez', primary: true, onClick: () => void spin() }
    const help = cfg.helpFor?.(winner)
    const seconds = cfg.helpFor && secondsIn(winner)
    const how = cfg.explain?.(winner)
    const adult = cfg.isAdult?.(winner)
    showResult({
      extra: help || seconds || how ? h('div', { class: 'result-extra' }, how && h('p', { class: 'result-how' }, how), seconds && timerBox(seconds), help && helpBox(help)) : null,
      emoji: cfg.emoji,
      kicker: player ? `Le toca a ${player}` : cfg.kicker,
      title: winner,
      detail: adult ? '🔞 Solo si todos están de acuerdo. Si no quieres, gira otra vez.' : finished && rest.length ? `Ya solo queda: ${rest[0]}` : `Salió entre ${items.length} ${cfg.noun[1]}`,
      actions: settings.autoRemove ? [{ label: 'Cerrar' }, again] : [{ label: cfg.removeLabel, onClick: remove }, again],
      onClose: settings.autoRemove ? remove : undefined,
    })
  }

  return {
    primary: () => void spin(),
    destroy: () => {
      destroyed = true
      wheel.destroy()
      if (document.fullscreenElement) void document.exitFullscreen()
    },
  }
}
