/** Imagen 1080 × 1350 (formato de Instagram) con los ganadores del sorteo. */
export interface RaffleResult {
  title: string
  winners: string[]
  alternates: string[]
  participants: number
  at: Date
}

const FONT = "ui-rounded, 'SF Pro Rounded', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
const MEDALS = ['🥇', '🥈', '🥉']

export function raffleImage(r: RaffleResult, site: string): Promise<Blob> {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#1d1550')
  bg.addColorStop(0.55, '#5a3cf0')
  bg.addColorStop(1, '#ff3d7f')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  const colors = ['#ffc233', '#06d6a0', '#4cc9f0', '#ff8c42', '#ffffff', '#f72585']
  for (let i = 0; i < 70; i++) {
    const top = i % 2 === 0
    ctx.save()
    ctx.translate(Math.random() * W, top ? Math.random() * 52 : H - Math.random() * 40)
    ctx.rotate(Math.random() * Math.PI)
    ctx.globalAlpha = 0.75
    ctx.fillStyle = colors[i % colors.length]
    ctx.fillRect(-6, -11, 12, 22)
    ctx.restore()
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.font = `900 74px ${FONT}`
  ctx.fillText(r.winners.length > 1 ? '¡Tenemos ganadores!' : '¡Tenemos ganador!', W / 2, 140)
  if (r.title) {
    ctx.font = `700 40px ${FONT}`
    ctx.globalAlpha = 0.92
    ctx.fillText(fit(ctx, r.title, 920), W / 2, 210)
    ctx.globalAlpha = 1
  }

  const cardX = 70
  const cardY = 260
  const cardW = W - 140
  const cardH = H - cardY - 190
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)'
  ctx.beginPath()
  ctx.roundRect(cardX, cardY, cardW, cardH, 44)
  ctx.fill()

  type Line = { head: string } | { mark: string; text: string }
  const lines: Line[] = [{ head: r.winners.length > 1 ? 'GANADORES' : 'GANADOR' }]
  r.winners.forEach((w, i) => lines.push({ mark: MEDALS[i] ?? `${i + 1}.`, text: w }))
  if (r.alternates.length) {
    lines.push({ head: 'SUPLENTES' })
    r.alternates.forEach((w, i) => lines.push({ mark: `${i + 1}.`, text: w }))
  }
  const available = cardH - 100
  let rowH = Math.min(lines.length <= 3 ? 150 : 104, available / lines.length)
  let shown = lines
  if (rowH < 44) {
    rowH = 44
    const fits = Math.floor(available / rowH) - 1
    shown = [...lines.slice(0, fits), { mark: '', text: `y ${lines.length - fits} más…` }]
  }
  let y = cardY + 50 + (available - rowH * shown.length) / 2 + rowH / 2
  ctx.textBaseline = 'middle'
  for (const line of shown) {
    if ('head' in line) {
      ctx.textAlign = 'center'
      ctx.fillStyle = '#6d4aff'
      ctx.font = `900 ${Math.round(rowH * 0.36)}px ${FONT}`
      ctx.fillText(line.head, W / 2, y + rowH * 0.08)
    } else {
      // Medalla y nombre centrados juntos.
      const size = Math.round(Math.min(rowH * 0.5, 70))
      ctx.fillStyle = '#1c1838'
      ctx.font = `800 ${size}px ${FONT}`
      const text = fit(ctx, line.text, cardW - 140 - (line.mark ? size * 1.5 : 0))
      const markW = line.mark ? ctx.measureText(line.mark).width + size * 0.4 : 0
      const left = W / 2 - (markW + ctx.measureText(text).width) / 2
      ctx.textAlign = 'left'
      if (line.mark) ctx.fillText(line.mark, left, y)
      ctx.fillText(text, left + markW, y)
    }
    y += rowH
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 34px ${FONT}`
  const date = r.at.toLocaleString('es', { dateStyle: 'long', timeStyle: 'short' })
  ctx.fillText(`${r.participants} participantes · ${date}`, W / 2, H - 112)
  ctx.globalAlpha = 0.85
  ctx.font = `600 30px ${FONT}`
  ctx.fillText(`Sorteado al azar en ${site}`, W / 2, H - 62)

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Sin imagen'))), 'image/png'))
}

function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  const chars = Array.from(text)
  while (chars.length && ctx.measureText(chars.join('') + '…').width > maxWidth) chars.pop()
  return chars.join('').trimEnd() + '…'
}
