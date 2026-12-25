import { describe, expect, it } from 'vitest'
import { ALPHABET, letterRange } from './letters'

describe('letterRange', () => {
  it('de la A a la Z son 27 letras, con la Ñ entre la N y la O', () => {
    expect(letterRange('A', 'Z')).toEqual(ALPHABET)
    expect(ALPHABET).toHaveLength(27)
    expect(letterRange('N', 'O')).toEqual(['N', 'Ñ', 'O'])
  })

  it('acepta el rango al revés y una sola letra', () => {
    expect(letterRange('D', 'B')).toEqual(['B', 'C', 'D'])
    expect(letterRange('Ñ', 'Ñ')).toEqual(['Ñ'])
    expect(letterRange('?', 'Z')).toEqual([])
  })
})
