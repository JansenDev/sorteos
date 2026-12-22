import { defineConfig, type Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

function publicFiles(dir: string, root = dir): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? publicFiles(path, root) : [relative(root, path).split('\\').join('/')]
  })
}

/** Genera sw.js con la lista de archivos de esta versión, para que la web funcione sin internet. */
function serviceWorker(): Plugin {
  return {
    name: 'sorteos-sw',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const hash = createHash('sha256')
      for (const [name, item] of Object.entries(bundle).sort(([a], [b]) => a.localeCompare(b))) {
        hash.update(name)
        hash.update(item.type === 'chunk' ? item.code : item.source)
      }
      const files = [...Object.keys(bundle), ...publicFiles('public')]
        .filter((f) => !f.endsWith('.map') && f !== 'index.html' && f !== 'og.png')
        .sort()
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: swSource(hash.digest('hex').slice(0, 12), files) })
    },
  }
}

const swSource = (version: string, files: string[]) => `// Generado al compilar: guarda la web para usarla sin internet.
const CACHE = 'sorteos-${version}'
const FILES = ${JSON.stringify(['./', ...files])}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('sorteos-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    // Primero internet (para ver siempre la última versión); sin conexión, la copia guardada.
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put('./', copy))
          }
          return response
        })
        .catch(() => caches.match('./')),
    )
    return
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)))
})
`

// Se publica en GitHub Pages en /sorteos/.
export default defineConfig({
  base: '/sorteos/',
  build: { target: 'es2022' },
  plugins: [serviceWorker()],
})
