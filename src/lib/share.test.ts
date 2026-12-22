import { describe, expect, it } from 'vitest'
import { decodeList, encodeList } from './share'

describe('enlaces con la lista', () => {
  it('ida y vuelta con tildes, eñes y emojis', () => {
    const items = ['Juan Pérez', 'Ñoño', '🍕 Pizza', '¿Quién?']
    const code = encodeList(items)
    expect(code).not.toMatch(/[+/=]/)
    expect(decodeList(code)).toEqual(items)
  })

  it('un enlace roto no carga nada', () => {
    expect(decodeList(null)).toBeNull()
    expect(decodeList('%%%')).toBeNull()
  })
})
