/** Listas dentro del enlace, para compartir una ruleta o un sorteo ya armado. */

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  bytes.forEach((b) => (binary += String.fromCharCode(b)))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(text: string): Uint8Array {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4))
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

export function encodeList(items: readonly string[]): string {
  return toBase64Url(new TextEncoder().encode(items.join('\n')))
}

export function decodeList(value: string | null): string[] | null {
  if (!value) return null
  try {
    return new TextDecoder()
      .decode(fromBase64Url(value))
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
  } catch {
    return null
  }
}

/** Enlace a una herramienta con su lista. */
export function shareUrl(route: string, items: readonly string[]): string {
  const base = location.href.split('#')[0]
  return `${base}#/${route}?l=${encodeList(items)}`
}
