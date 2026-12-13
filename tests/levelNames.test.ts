import { describe, expect, it } from 'vitest'
import { levelNames, newLevelNames } from '../src/index.js'

describe('niveaux générés', () => {
  it('nomme du plus bas au plus haut, en style court ou long', () => {
    expect(levelNames({ basements: 2, ground: true, floors: 3, roof: true, style: 'short' })).toEqual(['SS2', 'SS1', 'RDC', 'R+1', 'R+2', 'R+3', 'Terrasse'])
    expect(levelNames({ basements: 1, ground: true, floors: 2, roof: true, style: 'long' })).toEqual(['Sous-sol 1', 'Rez-de-chaussée', '1er étage', '2e étage', 'Toiture-terrasse'])
    expect(levelNames({ basements: 0, ground: false, floors: 0, roof: false, style: 'short' })).toEqual([])
  })

  it('ne recrée pas les niveaux existants', () => {
    expect(newLevelNames({ basements: 0, ground: true, floors: 2, roof: false, style: 'short' }, ['rdc', 'Local technique'])).toEqual(['R+1', 'R+2'])
  })
})
