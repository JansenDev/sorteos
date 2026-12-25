import { describe, expect, it } from 'vitest'
import { nameKey, parseLines, restoreNames, sortNames, uniqueNames } from './list'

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

describe('restoreNames', () => {
  it('devuelve a todos sin duplicar a quien se volvió a escribir', () => {
    expect(restoreNames(['Luis'], ['Ana', 'María'])).toEqual(['Luis', 'Ana', 'María'])
    expect(restoreNames(['ana'], ['Ana', 'Leo', 'Leo'])).toEqual(['ana', 'Leo', 'Leo'])
    expect(restoreNames([], ['Ana'])).toEqual(['Ana'])
  })
})

describe('sortNames', () => {
  it('ordena como en español', () => {
    expect(sortNames(['Ñandú', 'Oscar', 'Álvaro', 'Nora', 'beto'])).toEqual(['Álvaro', 'beto', 'Nora', 'Ñandú', 'Oscar'])
  })
})
