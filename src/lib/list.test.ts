import { describe, expect, it } from 'vitest'
import { nameKey, parseLines, sortNames, uniqueNames } from './list'

describe('parseLines', () => {
  it('un elemento por línea, con los espacios de adentro', () => {
    expect(parseLines('Juan Pérez\n  Ana López  \n\n\r\nLuis\r\n')).toEqual(['Juan Pérez', 'Ana López', 'Luis'])
  })

  it('un texto vacío no tiene elementos', () => {
    expect(parseLines('   \n \n')).toEqual([])
  })
})

describe('uniqueNames', () => {
  it('quita repetidos sin importar mayúsculas ni espacios de más', () => {
    expect(uniqueNames(['Ana', 'ana', 'Juan  Pérez', 'juan pérez', 'Luis'])).toEqual(['Ana', 'Juan  Pérez', 'Luis'])
    expect(nameKey('  JUAN   Pérez ')).toBe('juan pérez')
  })
})

describe('sortNames', () => {
  it('ordena como en español', () => {
    expect(sortNames(['Ñandú', 'Oscar', 'Álvaro', 'Nora', 'beto'])).toEqual(['Álvaro', 'beto', 'Nora', 'Ñandú', 'Oscar'])
  })
})
