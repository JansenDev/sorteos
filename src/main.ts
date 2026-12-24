import './style.css'
import { h, svg } from './ui/dom'
import { isDialogOpen } from './ui/dialog'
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

const TOOLS: Tool[] = [ruleta, dados, moneda, numero, tombola, equipos, retos]

const LOGO = `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d4aff"/><stop offset="1" stop-color="#ff3d7f"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#lg)"/><g transform="translate(32 35)"><circle r="21" fill="#fff"/><path d="M0 0 L0 -18 A18 18 0 0 1 18 0 Z" fill="#ffc233"/><path d="M0 0 L18 0 A18 18 0 0 1 0 18 Z" fill="#06d6a0"/><path d="M0 0 L0 18 A18 18 0 0 1 -18 0 Z" fill="#4361ee"/><path d="M0 0 L-18 0 A18 18 0 0 1 0 -18 Z" fill="#ff4d6d"/><circle r="5" fill="#1c1838"/></g><path d="M32 6 L38 16 L26 16 Z" fill="#1c1838"/></svg>`

type Theme = 'light' | 'dark'
let theme: Theme = load<Theme | null>('tema', null) ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

const themeBtn = h('button', { type: 'button', class: 'icon-btn', onclick: () => ((theme = theme === 'dark' ? 'light' : 'dark'), save('tema', theme), applyTheme()) })
const soundBtn = h('button', { type: 'button', class: 'icon-btn', onclick: () => (setSound(!isSoundOn()), paintSound()) })
const installBtn = h('button', { type: 'button', class: 'btn btn-sm install', hidden: true }, '⬇️ Instalar')

// App nativa para Android: el APK firmado del último release de GitHub (no está en Play Store).
const APK_URL = 'https://github.com/JansenDev/sorteos/releases/latest/download/Sorteos.apk'
const isAndroid = /Android/i.test(navigator.userAgent)
// iPadOS se presenta como Mac, pero con pantalla táctil.
const isApple = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
const isStandalone = matchMedia('(display-mode: standalone)').matches
const appBtn = h('a', { class: 'btn btn-sm app-link', href: APK_URL, hidden: isApple || isStandalone, title: 'Descargar la app para Android (APK)' }, '📲 APK')
const appCard = h(
  'section',
  { class: 'app-card', 'aria-labelledby': 'app-titulo' },
  h('div', { class: 'app-card-icon', 'aria-hidden': 'true' }, '📲'),
  h(
    'div',
    { class: 'app-card-text' },
    h('h2', { id: 'app-titulo' }, 'App para Android'),
    h('p', null, 'Las mismas 7 herramientas en una app nativa: funciona sin internet, vibra con cada resultado y guarda tus listas en el celular. Gratis y sin anuncios.'),
    h('p', { class: 'app-card-note' }, 'Se descarga como APK firmado (Android 8 o superior). Al abrirlo, Android te pedirá permitir instalar apps desde tu navegador. No está en Play Store.'),
  ),
  h('a', { class: 'btn btn-primary', href: APK_URL }, '⬇️ Descargar APK'),
)
const nav = h(
  'nav',
  { class: 'nav', 'aria-label': 'Tipos de sorteo' },
  TOOLS.map((t) => h('a', { href: `#/${t.id}`, 'data-id': t.id }, h('span', { 'aria-hidden': 'true' }, t.emoji), t.name)),
)
const main = h('main', { id: 'contenido' })

document.getElementById('app')!.append(
  h(
    'header',
    { class: 'topbar' },
    h('div', { class: 'topbar-inner' }, h('a', { class: 'brand', href: '#/ruleta' }, svg(LOGO), 'Sorteos'), appBtn, installBtn, soundBtn, themeBtn),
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
  const tool = TOOLS.find((t) => t.id === path) ?? TOOLS[0]
  current.destroy?.()
  clearConfetti()
  main.replaceChildren(h('div', { class: 'page-head' }, h('h1', null, `${tool.emoji} ${tool.title}`), h('p', null, tool.description)))
  current = tool.mount(main, new URLSearchParams(query))
  nav.querySelectorAll('a').forEach((a) => {
    const active = a.dataset.id === tool.id
    if (active) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
    if (active) a.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })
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

let installPrompt: (Event & { prompt(): Promise<void> }) | null = null
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installPrompt = e as typeof installPrompt
  // En Android se ofrece la app nativa en lugar de instalar la web.
  installBtn.hidden = isAndroid
})
installBtn.addEventListener('click', async () => {
  await installPrompt?.prompt()
  installPrompt = null
  installBtn.hidden = true
})

applyTheme()
paintSound()
window.addEventListener('hashchange', route)
route()

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`))
}
