import { describe, expect, it } from 'vitest'
import { makeTeams, teamCountForSize } from './teams'

const people = Array.from({ length: 11 }, (_, i) => `P${i}`)

describe('makeTeams', () => {
  it('reparte a todos en equipos parejos', () => {
    const teams = makeTeams(people, 3)
    expect(teams).toHaveLength(3)
    expect(teams.flat().sort()).toEqual(people.slice().sort())
    const sizes = teams.map((t) => t.length)
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
  })

  it('no arma más equipos que personas', () => {
    expect(makeTeams(['a', 'b'], 5)).toHaveLength(2)
  })
})

describe('teamCountForSize', () => {
  it('calcula cuántos equipos salen', () => {
    expect(teamCountForSize(11, 3)).toBe(4)
    expect(teamCountForSize(12, 3)).toBe(4)
    expect(teamCountForSize(0, 3)).toBe(0)
  })
})
