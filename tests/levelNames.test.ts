import { describe, expect, it } from 'vitest'
import { cleanRoomNames, levelNames, levelRank, ROOM_PRESETS, levelRoomCode, newLevelNames, newRoomNames, roomNames } from '../src/index.js'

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

describe('locaux générés', () => {
  it('reconnaît le rang des niveaux comme l\'API', () => {
    expect(levelRank('SS2')).toBe(-2)
    expect(levelRank('Sous-sol 1')).toBe(-1)
    expect(levelRank('RDC')).toBe(0)
    expect(levelRank('Rez-de-chaussée')).toBe(0)
    expect(levelRank('Mezzanine')).toBe(0.5)
    expect(levelRank('R+3')).toBe(3)
    expect(levelRank('2e étage')).toBe(2)
    expect(levelRank('Toiture-terrasse')).toBe(1000)
    expect(levelRank('Niveau A')).toBeNull()
    expect(['SS1', 'RDC', 'Mezzanine', 'R+12', 'Terrasse', 'Niveau A'].map(levelRoomCode)).toEqual(['S1', '0', 'M', '12', 'T', 'Niveau A-'])
  })

  it('numérote simplement ou par niveau, avec ou sans mot devant', () => {
    expect(roomNames('R+1', { prefix: 'Bureau', count: 3, start: 1, numbering: 'simple' })).toEqual(['Bureau 1', 'Bureau 2', 'Bureau 3'])
    expect(roomNames('R+1', { prefix: '', count: 2, start: 1, numbering: 'level' })).toEqual(['101', '102'])
    expect(roomNames('RDC', { prefix: 'Chambre', count: 2, start: 9, numbering: 'level' })).toEqual(['Chambre 009', 'Chambre 010'])
    expect(roomNames('SS1', { prefix: ' Cave ', count: 1, start: 1, numbering: 'level' })).toEqual(['Cave S101'])
    expect(roomNames('Niveau A', { prefix: '', count: 1, start: 1, numbering: 'level' })).toEqual(['Niveau A-01'])
    expect(roomNames('R+1', { prefix: 'B', count: 500, start: 1, numbering: 'simple' })).toHaveLength(100)
    expect(roomNames('R+1', { prefix: 'B', count: 0, start: 1, numbering: 'simple' })).toEqual([])
  })

  it('ajoute des locaux non numérotés avant les numérotés, sans doublon', () => {
    expect(cleanRoomNames([' Hall ', 'hall', '', 'Local  technique'])).toEqual(['Hall', 'Local technique'])
    expect(cleanRoomNames(Array.from({ length: 80 }, (_, i) => `L${i}`))).toHaveLength(50)
    expect(roomNames('R+1', { names: ['Hall', 'Local technique'], prefix: '', count: 0, start: 1, numbering: 'level' })).toEqual(['Hall', 'Local technique'])
    expect(roomNames('R+1', { names: ['Palier', 'Bureau 1'], prefix: 'Bureau', count: 2, start: 1, numbering: 'simple' })).toEqual(['Palier', 'Bureau 1', 'Bureau 2'])
    expect(ROOM_PRESETS).toContain('Local technique')
    expect(new Set(ROOM_PRESETS.map((n) => n.toLowerCase())).size).toBe(ROOM_PRESETS.length)
  })

  it('ne recrée pas les locaux existants', () => {
    expect(newRoomNames('R+1', { prefix: 'Bureau', count: 3, start: 1, numbering: 'simple' }, ['bureau 2'])).toEqual(['Bureau 1', 'Bureau 3'])
  })
})
