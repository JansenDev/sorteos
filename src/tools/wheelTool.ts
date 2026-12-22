import { h } from '../ui/dom'
import { Wheel } from '../ui/wheel'
import { listEditor } from '../ui/listEditor'
import { History } from '../ui/history'
import { chip, segmented, toggle } from '../ui/controls'
import { showResult } from '../ui/dialog'
import { confetti } from '../ui/confetti'
import { fanfare, tick } from '../ui/sound'
import { toast } from '../ui/toast'
import { reducedMotion } from '../ui/motion'
import { load, save } from '../lib/storage'
import { parseLines, nameKey } from '../lib/list'
import { pick, randomFloat, randomInt } from '../lib/random'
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
  /** Lista opcional de jugadores: también se sortea a quién le toca. */
  players?: boolean
}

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

  const packChips: HTMLButtonElement[] = []
  const editor = listEditor({
    route: cfg.route,
    storageKey: `${cfg.route}.lista`,
    label: cfg.label,
    placeholder: cfg.placeholder,
    defaults: cfg.defaults,
    noun: cfg.noun,
    params,
    onChange: (items) => {
      wheel.setItems(items)
      markPack(items)
    },
  })

  const side = h('div', { class: 'side' })
  if (cfg.packs) {
    cfg.packs.forEach((p) => packChips.push(chip(p.name, () => editor.setItems(p.items))))
    side.append(h('section', { class: 'card' }, h('h2', null, '📦 Listas listas para jugar'), h('div', { class: 'chips' }, packChips)))
  }
  side.append(editor.el)

  let playersBox: HTMLTextAreaElement | null = null
  if (cfg.players) {
    playersBox = h('textarea', {
      class: 'list-input small',
      rows: 4,
      placeholder: 'Ana\nLuis\nMaría',
      spellcheck: 'false',
      'aria-label': 'Jugadores',
    })
    playersBox.value = load(`${cfg.route}.jugadores`, '')
    playersBox.addEventListener('input', () => save(`${cfg.route}.jugadores`, playersBox!.value))
    side.append(
      h(
        'section',
        { class: 'card' },
        h('h2', null, '👥 Jugadores (opcional)'),
        h('p', { class: 'hint' }, 'Si escribes nombres, también se sortea a quién le toca.'),
        playersBox,
      ),
    )
  }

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

  function markPack(items: string[]) {
    if (!cfg.packs) return
    const key = items.map(nameKey).join('\n')
    cfg.packs.forEach((p, i) => packChips[i]?.setAttribute('aria-pressed', String(p.items.map(nameKey).join('\n') === key)))
  }

  function toggleFull() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void stage.requestFullscreen?.().catch(() => toast('Tu navegador no permite pantalla completa'))
  }

  async function spin() {
    if (wheel.spinning) return
    const items = editor.items()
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
    const players = playersBox ? parseLines(playersBox.value) : []
    const player = players.length ? pick(players) : null
    history.add(player ? `${player}: ${winner}` : winner)
    last.replaceChildren(player ? `Le toca a ${player}: ` : 'Salió: ', h('strong', null, winner))
    fanfare()
    confetti()

    const remove = () => editor.removeOne(winner)
    const again = { label: 'Girar otra vez', primary: true, onClick: () => void spin() }
    showResult({
      emoji: cfg.emoji,
      kicker: player ? `Le toca a ${player}` : cfg.kicker,
      title: winner,
      detail: `Salió entre ${items.length} ${cfg.noun[1]}`,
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
