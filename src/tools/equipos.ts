import { h } from '../ui/dom'
import { History } from '../ui/history'
import { listEditor } from '../ui/listEditor'
import { group, segmented, stepper, toggle } from '../ui/controls'
import { copyText } from '../ui/clipboard'
import { toast } from '../ui/toast'
import { pop } from '../ui/sound'
import { load, save } from '../lib/storage'
import { randomInt, shuffle } from '../lib/random'
import { makeTeams, teamCountForSize } from '../lib/teams'
import { inkFor } from '../lib/colors'
import type { Tool } from './types'

export const TEAMS = [
  { name: 'Rojo', color: '#ff4d6d', emoji: '🔴' },
  { name: 'Azul', color: '#4361ee', emoji: '🔵' },
  { name: 'Verde', color: '#06d6a0', emoji: '🟢' },
  { name: 'Amarillo', color: '#ffc233', emoji: '🟡' },
  { name: 'Morado', color: '#7b2cbf', emoji: '🟣' },
  { name: 'Naranja', color: '#ff8c42', emoji: '🟠' },
  { name: 'Celeste', color: '#4cc9f0', emoji: '🩵' },
  { name: 'Rosado', color: '#f72585', emoji: '🩷' },
  { name: 'Marrón', color: '#9c6644', emoji: '🟤' },
  { name: 'Negro', color: '#2b2840', emoji: '⚫' },
  { name: 'Blanco', color: '#e4e1f0', emoji: '⚪' },
  { name: 'Gris', color: '#8d8aa5', emoji: '🩶' },
]
const team = (i: number) => TEAMS[i] ?? { name: `${i + 1}`, color: '#8d8aa5', emoji: '👥' }

type Mode = 'equipos' | 'turnos'
type By = 'cantidad' | 'tamano'

export const equipos: Tool = {
  id: 'equipos',
  name: 'Equipos',
  emoji: '👥',
  title: 'Equipos y turnos',
  description: 'Reparte a todos en equipos parejos al azar, o sortea el orden de los turnos.',
  mount(root, params) {
    const s = load('equipos.ajustes', { mode: 'equipos' as Mode, by: 'cantidad' as By, teams: 2, size: 3, captain: false })
    const persist = () => save('equipos.ajustes', s)
    const history = new History('equipos')
    let lastText = ''

    const out = h(
      'div',
      { class: 'teams-out', 'aria-live': 'polite' },
      h('p', { class: 'empty-state' }, h('span', { class: 'big' }, '👥'), 'Aquí aparecerán los equipos.'),
    )
    const button = h('button', { type: 'button', class: 'btn btn-primary btn-xl', onclick: () => run() })
    const copyBtn = h(
      'button',
      { type: 'button', class: 'btn btn-sm', hidden: true, onclick: async () => toast((await copyText(lastText)) ? 'Copiado' : 'No se pudo copiar') },
      '📋 Copiar',
    )
    const stage = h('section', { class: 'card stage' }, out, button, copyBtn)

    const editor = listEditor({
      route: 'equipos',
      storageKey: 'equipos.lista',
      label: 'Personas',
      placeholder: 'Una persona por línea\nAna\nLuis\n…',
      defaults: ['Ana', 'Luis', 'María', 'Carlos', 'Sofía', 'Diego', 'Valeria', 'Jorge', 'Lucía', 'Mateo'],
      noun: ['persona', 'personas'],
      params,
    })
    const mode = segmented(
      'Qué quieres hacer',
      [
        { value: 'equipos', label: '👥 Armar equipos' },
        { value: 'turnos', label: '🔢 Orden de turnos' },
      ],
      s.mode,
      (v) => ((s.mode = v), persist(), sync()),
    )
    const by = segmented(
      'Dividir por',
      [
        { value: 'cantidad', label: 'Número de equipos' },
        { value: 'tamano', label: 'Personas por equipo' },
      ],
      s.by,
      (v) => ((s.by = v), persist(), sync()),
    )
    const teams = stepper('Número de equipos', { min: 2, max: 20, value: s.teams, onChange: (v) => ((s.teams = v), persist()) })
    const size = stepper('Personas por equipo', { min: 1, max: 50, value: s.size, onChange: (v) => ((s.size = v), persist()) })
    const teamOptions = h(
      'div',
      { class: 'stack' },
      group('Dividir por', by.el),
      teams.el,
      size.el,
      toggle('Elegir un capitán en cada equipo', s.captain, (v) => ((s.captain = v), persist())),
    )

    root.append(
      h(
        'div',
        { class: 'tool' },
        stage,
        h('div', { class: 'side' }, h('section', { class: 'card stack' }, h('h2', null, '⚙️ Opciones'), mode.el, teamOptions), editor.el, history.el),
      ),
    )
    sync()

    function sync() {
      teamOptions.hidden = s.mode !== 'equipos'
      teams.el.hidden = s.by !== 'cantidad'
      size.el.hidden = s.by !== 'tamano'
      button.textContent = s.mode === 'equipos' ? '👥 Armar equipos' : '🔢 Sortear el orden'
    }

    function run() {
      const people = editor.items()
      if (people.length < 2) {
        toast('Escribe al menos 2 personas, una por línea')
        return editor.focus()
      }
      if (s.mode === 'turnos') {
        const order = shuffle(people)
        out.replaceChildren(
          h(
            'ol',
            { class: 'order' },
            order.map((p, i) => h('li', { style: { '--i': String(i) } }, h('span', { class: 'num' }, String(i + 1)), h('span', null, p))),
          ),
        )
        lastText = order.map((p, i) => `${i + 1}. ${p}`).join('\n')
        history.add(`Orden: ${order.join(', ')}`)
      } else {
        const count = s.by === 'cantidad' ? s.teams : teamCountForSize(people.length, s.size)
        if (count > people.length) {
          toast(`Con ${people.length} personas se pueden armar hasta ${people.length} equipos`)
          return
        }
        if (count < 2) {
          toast('Así sale un solo equipo: baja las personas por equipo')
          return
        }
        const result = makeTeams(people, count)
        const captains = result.map((t) => (s.captain ? randomInt(t.length) : -1))
        out.replaceChildren(
          h(
            'div',
            { class: 'teams' },
            result.map((members, i) =>
              h(
                'article',
                { class: 'team', style: { '--c': team(i).color, '--i': String(i) } },
                h(
                  'header',
                  { class: 'team-head', style: { color: inkFor(team(i).color) } },
                  h('span', null, `Equipo ${team(i).name}`),
                  h('span', null, String(members.length)),
                ),
                h(
                  'ul',
                  null,
                  members.map((m, j) => h('li', null, m, j === captains[i] && h('span', { class: 'captain', title: 'Capitán' }, ' ⭐ capitán'))),
                ),
              ),
            ),
          ),
        )
        lastText = result
          .map((members, i) => `${team(i).emoji} Equipo ${team(i).name}: ${members.map((m, j) => (j === captains[i] ? `${m} ⭐` : m)).join(', ')}`)
          .join('\n')
        history.add(result.map((members, i) => `${team(i).name}: ${members.join(', ')}`).join(' · '))
      }
      copyBtn.hidden = false
      pop()
    }

    return { primary: run }
  },
}
