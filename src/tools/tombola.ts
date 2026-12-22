import { h } from '../ui/dom'
import { History } from '../ui/history'
import { listEditor } from '../ui/listEditor'
import { labeled, stepper, toggle } from '../ui/controls'
import { copyText } from '../ui/clipboard'
import { toast } from '../ui/toast'
import { confetti } from '../ui/confetti'
import { fanfare, pop, tick } from '../ui/sound'
import { coarsePointer, reducedMotion, sleep } from '../ui/motion'
import { raffleImage, type RaffleResult } from '../ui/raffleImage'
import { load, save } from '../lib/storage'
import { uniqueNames } from '../lib/list'
import { drawWinners } from '../lib/raffle'
import type { Tool } from './types'

const MEDALS = ['🥇', '🥈', '🥉']

export const tombola: Tool = {
  id: 'tombola',
  name: 'Tómbola',
  emoji: '🎟️',
  title: 'Tómbola de ganadores',
  description: 'Para sorteos de verdad: saca uno o varios ganadores sin repetir, con suplentes, y comparte el resultado.',
  mount(root, params) {
    const s = load('tombola.ajustes', { title: '', winners: 1, alternates: 0, tickets: false, suspense: true })
    const persist = () => save('tombola.ajustes', s)
    const history = new History('tombola')
    let running = false
    let aborted = false
    let last: RaffleResult | null = null

    const urnLabel = h('div', { class: 'urn-label' }, 'Tómbola')
    const name = h('div', { class: 'urn-name idle' }, '¿Quién ganará?')
    const list = h('ol', { class: 'winners' })
    const button = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => void draw() }, '🎟️ Sortear')
    const actions = h(
      'div',
      { class: 'actions', hidden: true },
      h('button', { type: 'button', class: 'btn', onclick: () => void copy() }, '📋 Copiar resultados'),
      h('button', { type: 'button', class: 'btn', onclick: () => void saveImage() }, '🖼️ Guardar imagen'),
    )
    const stage = h(
      'section',
      { class: 'card stage' },
      h('div', { class: 'urn-window', 'aria-live': 'polite' }, urnLabel, name),
      button,
      list,
      actions,
    )

    const editor = listEditor({
      route: 'tombola',
      storageKey: 'tombola.lista',
      label: 'Participantes',
      placeholder: 'Un participante por línea\nAna Torres\n@luis.mx\n…',
      defaults: ['Ana Torres', 'Luis Ramírez', '@maria.fer', 'Carlos Díaz', 'Sofía Paredes', '@diego_23', 'Valeria Quispe', 'Jorge Huamán', 'Lucía Rojas', '@andre.lima'],
      noun: ['participante', 'participantes'],
      params,
    })
    const titleInput = h('input', {
      type: 'text',
      class: 'text-input',
      maxlength: 80,
      value: s.title,
      placeholder: 'Ej.: 2 entradas para el cine',
      oninput: () => ((s.title = titleInput.value.trim()), persist()),
    })
    const winners = stepper('Ganadores', { min: 1, max: 100, value: s.winners, onChange: (v) => ((s.winners = v), persist()) })
    const alternates = stepper('Suplentes', { min: 0, max: 50, value: s.alternates, onChange: (v) => ((s.alternates = v), persist()) })

    root.append(
      h(
        'div',
        { class: 'tool' },
        stage,
        h(
          'div',
          { class: 'side' },
          editor.el,
          h(
            'section',
            { class: 'card stack' },
            h('h2', null, '⚙️ Sorteo'),
            labeled('¿Qué se sortea? (opcional)', titleInput),
            h('div', { class: 'row' }, winners.el, alternates.el),
            toggle(
              'Cada línea es un boleto',
              s.tickets,
              (v) => ((s.tickets = v), persist()),
              'Quien aparece 2 veces tiene el doble de oportunidades, pero gana una sola vez.',
            ),
            toggle('Con suspenso', s.suspense, (v) => ((s.suspense = v), persist()), 'Los nombres pasan rápido antes de cada ganador.'),
          ),
          history.el,
        ),
      ),
    )

    async function draw() {
      if (running) return
      const items = editor.items()
      const entries = s.tickets ? items : uniqueNames(items)
      const people = uniqueNames(entries)
      const need = s.winners + s.alternates
      if (!people.length) {
        toast('Escribe los participantes, uno por línea')
        return editor.focus()
      }
      if (need > people.length) {
        toast(`Hay ${people.length} participante${people.length === 1 ? '' : 's'} y pides ${need} (ganadores + suplentes)`)
        return
      }
      running = true
      button.disabled = true
      editor.setLocked(true)
      actions.hidden = true
      list.replaceChildren()
      const picks = drawWinners(entries, need)
      const suspense = s.suspense && !reducedMotion()
      for (let i = 0; i < picks.length; i++) {
        const alternate = i >= s.winners
        if (i === s.winners) list.append(h('li', { class: 'section' }, 'Suplentes'))
        urnLabel.textContent = alternate
          ? `Suplente ${i - s.winners + 1}`
          : s.winners > 1
            ? `Ganador ${i + 1} de ${s.winners}`
            : 'Ganador'
        await reveal(people, picks[i], suspense ? (alternate ? 1500 : 2600) : 200)
        if (aborted) return
        list.append(
          h(
            'li',
            null,
            alternate ? h('span', { class: 'place' }, `S${i - s.winners + 1}`) : MEDALS[i] ? h('span', { class: 'medal' }, MEDALS[i]) : h('span', { class: 'place' }, `${i + 1}.º`),
            h('span', null, picks[i]),
          ),
        )
        await sleep(suspense ? 500 : 60)
        if (aborted) return
      }
      last = {
        title: s.title,
        winners: picks.slice(0, s.winners),
        alternates: picks.slice(s.winners),
        participants: people.length,
        at: new Date(),
      }
      urnLabel.textContent = last.winners.length > 1 ? '¡Felicidades!' : 'Ganador'
      name.textContent = last.winners.length > 1 ? `🎉 ${last.winners.length} ganadores` : last.winners[0]
      running = false
      button.disabled = false
      button.textContent = '🎟️ Sortear de nuevo'
      editor.setLocked(false)
      actions.hidden = false
      fanfare()
      confetti()
      history.add(`${s.title ? s.title + ': ' : ''}${last.winners.join(', ')}${last.alternates.length ? ` (suplentes: ${last.alternates.join(', ')})` : ''}`)
    }

    async function reveal(pool: string[], winner: string, ms: number) {
      name.classList.remove('idle', 'win')
      const end = performance.now() + ms
      let delay = 45
      while (pool.length > 1 && performance.now() + delay < end && !aborted) {
        name.textContent = pool[Math.floor(Math.random() * pool.length)]
        tick()
        await sleep(delay)
        delay = Math.min(delay * 1.09, 230)
      }
      name.textContent = winner
      name.classList.add('win')
      name.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)' }], {
        duration: 450,
        easing: 'ease-out',
      })
      pop()
    }

    const site = () => location.href.split('#')[0]

    function resultText(r: RaffleResult): string {
      const lines = [
        `🎉 ${r.title || 'Resultados del sorteo'}`,
        `📅 ${r.at.toLocaleString('es', { dateStyle: 'long', timeStyle: 'short' })}`,
        `👥 ${r.participants} participantes`,
        '',
        r.winners.length > 1 ? '🏆 Ganadores:' : '🏆 Ganador:',
        ...r.winners.map((w, i) => `${MEDALS[i] ?? `${i + 1}.`} ${w}`),
      ]
      if (r.alternates.length) lines.push('', '🔁 Suplentes:', ...r.alternates.map((w, i) => `${i + 1}. ${w}`))
      lines.push('', `Sorteado al azar en ${site()}`)
      return lines.join('\n')
    }

    async function copy() {
      if (last) toast((await copyText(resultText(last))) ? 'Resultados copiados: pégalos donde quieras' : 'No se pudo copiar')
    }

    async function saveImage() {
      if (!last) return
      const blob = await raffleImage(last, site().replace(/^https?:\/\//, '').replace(/\/$/, ''))
      const file = new File([blob], 'sorteo.png', { type: 'image/png' })
      if (coarsePointer() && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: last.title || 'Resultados del sorteo' })
          return
        } catch (e) {
          if ((e as DOMException).name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(blob)
      const a = h('a', { href: url, download: `sorteo-${last.at.toISOString().slice(0, 10)}.png` })
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      toast('Imagen guardada')
    }

    return { primary: () => void draw(), destroy: () => void (aborted = true) }
  },
}
