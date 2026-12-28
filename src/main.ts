import './style.css'
import { h, svg } from './ui/dom'
import { isDialogOpen, showResult } from './ui/dialog'
import { isSoundOn, setSound } from './ui/sound'
import { clearConfetti } from './ui/confetti'
import { load, save } from './lib/storage'
import type { Tool, ToolHandle } from './tools/types'
import { ruleta } from './tools/ruleta'
import { dados } from './tools/dados'
import { moneda } from './tools/moneda'
import { numero } from './tools/numero'
import { tombola } from './tools/tombola'
import { equipos } from './tools/equipos'
import { retos } from './tools/retos'
import { charadas } from './tools/charadas'
import { previa } from './tools/previa'
import { impostor } from './tools/impostor'
import { bomba } from './tools/bomba'
import { prefieres } from './tools/prefieres'
import { copas } from './tools/copas'

interface Section {
  name: string
  emoji: string
  tools: Tool[]
  /** Última herramienta abierta: a ella vuelve la pestaña de la sección. */
  last: string
}
const SECTIONS: Section[] = [
  { name: 'Sorteos', emoji: '🎡', tools: [ruleta, dados, moneda, numero, tombola, equipos], last: ruleta.id },
  { name: 'Juegos', emoji: '🎮', tools: [charadas, previa, impostor, bomba, prefieres, copas, retos], last: charadas.id },
]

const LOGO = `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d4aff"/><stop offset="1" stop-color="#ff3d7f"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#lg)"/><g transform="translate(32 35)"><circle r="21" fill="#fff"/><path d="M0 0 L0 -18 A18 18 0 0 1 18 0 Z" fill="#ffc233"/><path d="M0 0 L18 0 A18 18 0 0 1 0 18 Z" fill="#06d6a0"/><path d="M0 0 L0 18 A18 18 0 0 1 -18 0 Z" fill="#4361ee"/><path d="M0 0 L-18 0 A18 18 0 0 1 0 -18 Z" fill="#ff4d6d"/><circle r="5" fill="#1c1838"/></g><path d="M32 6 L38 16 L26 16 Z" fill="#1c1838"/></svg>`

type Theme = 'light' | 'dark'
let theme: Theme = load<Theme | null>('tema', null) ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

const themeBtn = h('button', { type: 'button', class: 'icon-btn', onclick: () => ((theme = theme === 'dark' ? 'light' : 'dark'), save('tema', theme), applyTheme()) })
const soundBtn = h('button', { type: 'button', class: 'icon-btn', onclick: () => (setSound(!isSoundOn()), paintSound()) })

// App nativa para Android: el APK firmado del último release de GitHub (no está en Play Store).
const APK_URL = 'https://github.com/JansenDev/sorteos/releases/latest/download/Sorteos.apk'
const isAndroid = /Android/i.test(navigator.userAgent)
// iPadOS se presenta como Mac, pero con pantalla táctil.
const isApple = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
const isStandalone = matchMedia('(display-mode: standalone)').matches
const appBtn = h('a', { class: 'btn btn-sm app-link', href: APK_URL, hidden: isApple || isStandalone, title: 'Descargar la app para Android (APK)' }, '📲 APK')
// La web también se instala como app (PWA), sin APK. Se oculta si ya se abrió instalada.
const installBtn = h('button', { type: 'button', class: 'btn btn-sm install', hidden: isStandalone, title: 'Instalar la app web', onclick: () => void installWeb() }, '⬇️ Instalar')
const installCardBtn = h('button', { type: 'button', class: 'btn', hidden: isStandalone, onclick: () => void installWeb() }, '⬇️ Instalar app web')
const appCard = h(
  'section',
  { class: 'app-card', 'aria-labelledby': 'app-titulo' },
  h('div', { class: 'app-card-icon', 'aria-hidden': 'true' }, '📲'),
  h(
    'div',
    { class: 'app-card-text' },
    h('h2', { id: 'app-titulo' }, 'Lleva Sorteos en tu celular o computadora'),
    h('p', null, 'La app web se instala desde el navegador en cualquier equipo. El APK es la app nativa para Android y vibra con cada resultado. Las dos funcionan sin internet, gratis y sin anuncios.'),
    h('p', { class: 'app-card-note' }, 'El APK va firmado y necesita Android 8 o superior. Al abrirlo, Android te pedirá permitir instalar apps desde tu navegador. No está en Play Store.'),
  ),
  h('div', { class: 'app-card-actions' }, installCardBtn, h('a', { class: 'btn btn-primary', href: APK_URL }, '📲 Descargar APK')),
)
const nav = h('nav', { class: 'nav', 'aria-label': 'Herramientas' })
const sectionLinks = SECTIONS.map((s) => h('a', { href: `#/${s.last}` }, h('span', { 'aria-hidden': 'true' }, s.emoji), s.name))
const sections = h('nav', { class: 'sections', 'aria-label': 'Secciones' }, sectionLinks)
const main = h('main', { id: 'contenido' })

document.getElementById('app')!.append(
  h(
    'header',
    { class: 'topbar' },
    h('div', { class: 'topbar-inner' }, h('a', { class: 'brand', href: '#/ruleta' }, svg(LOGO), 'Sorteos'), sections, appBtn, installBtn, soundBtn, themeBtn),
    nav,
  ),
  main,
  h(
    'footer',
    { class: 'footer' },
    appCard,
    h('p', null, '🔒 Azar justo: cada resultado sale del generador criptográfico de tu navegador, el mismo que se usa para crear contraseñas.'),
    h('p', null, '📱 Tus listas se guardan solo en este dispositivo: nada se envía a ningún servidor. Funciona sin internet y se puede instalar como app.'),
  ),
)

function applyTheme() {
  document.documentElement.dataset.theme = theme
  themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙'
  themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro')
  themeBtn.title = themeBtn.getAttribute('aria-label')!
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d0b1d' : '#f5f3fc')
}

function paintSound() {
  soundBtn.textContent = isSoundOn() ? '🔊' : '🔇'
  soundBtn.setAttribute('aria-label', isSoundOn() ? 'Silenciar' : 'Activar sonido')
  soundBtn.title = soundBtn.getAttribute('aria-label')!
}

let current: ToolHandle = {}
let currentId = ''

function route() {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?')
  const section = SECTIONS.find((s) => s.tools.some((t) => t.id === path)) ?? SECTIONS[0]
  const tool = section.tools.find((t) => t.id === path) ?? section.tools[0]
  section.last = tool.id
  current.destroy?.()
  clearConfetti()
  main.replaceChildren(h('div', { class: 'page-head' }, h('h1', null, `${tool.emoji} ${tool.title}`), h('p', null, tool.description)))
  current = tool.mount(main, new URLSearchParams(query))
  SECTIONS.forEach((s, i) => {
    sectionLinks[i].setAttribute('href', `#/${s.last}`)
    if (s === section) sectionLinks[i].setAttribute('aria-current', 'true')
    else sectionLinks[i].removeAttribute('aria-current')
  })
  const hadFocus = nav.contains(document.activeElement)
  nav.replaceChildren(
    ...section.tools.map((t) =>
      h('a', { href: `#/${t.id}`, 'aria-current': t === tool && 'page' }, h('span', { 'aria-hidden': 'true' }, t.emoji), t.name),
    ),
  )
  const active = nav.querySelector<HTMLElement>('[aria-current]')
  active?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  if (hadFocus) active?.focus()
  document.title = `${tool.title} · Sorteos`
  if (currentId && currentId !== tool.id) window.scrollTo({ top: 0 })
  currentId = tool.id
}

document.addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.key !== ' ' && e.key !== 'Enter')) return
  const target = e.target as HTMLElement
  if (target.closest('input, textarea, select, button, a, summary, [contenteditable]') || isDialogOpen()) return
  if (!current.primary) return
  e.preventDefault()
  current.primary()
})

let installPrompt: (Event & { prompt(): Promise<unknown> }) | null = null
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installPrompt = e as typeof installPrompt
})
window.addEventListener('appinstalled', () => {
  installPrompt = null
  installBtn.hidden = installCardBtn.hidden = true
})

/** Abre la instalación del navegador o, si no la ofrece, explica cómo hacerlo a mano. */
async function installWeb(): Promise<void> {
  if (installPrompt) {
    const prompt = installPrompt
    installPrompt = null
    await prompt.prompt()
    return
  }
  const ua = navigator.userAgent
  const detail = isApple
    ? 'Toca Compartir y elige «Agregar a inicio».'
    : isAndroid
      ? 'Abre el menú del navegador (⋮) y elige «Instalar app» o «Agregar a pantalla principal». Si ya la instalaste, búscala entre tus apps.'
      : /Firefox/i.test(ua)
        ? 'Si Firefox no te da la opción de instalar, abre esta página en Chrome o Edge y pulsa «Instalar».'
        : /Macintosh/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua)
          ? 'En Safari, abre el menú Archivo y elige «Agregar al Dock».'
          : 'Busca el ícono de instalar en la barra de direcciones o la opción «Instalar» en el menú del navegador. Si ya la instalaste, ábrela desde tus aplicaciones.'
  showResult({ emoji: '⬇️', kicker: 'App web', title: 'Instalar Sorteos', detail, actions: [{ label: 'Entendido', primary: true }] })
}

applyTheme()
paintSound()
window.addEventListener('hashchange', route)
route()

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`))
}
