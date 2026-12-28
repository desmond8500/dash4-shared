import { describe, expect, it } from 'vitest'
import { dashcadEquipment, dashcadSize, filterDashcadEquipment, isDashcadMessage } from '../src/dashcad'

describe('DashCAD', () => {
  it('reconnaît les messages de DashCAD', () => {
    expect(isDashcadMessage({ dash4: 1, type: 'ready', version: '0.9.17' })).toBe(true)
    expect(isDashcadMessage({ dash4: 1, type: 'save', doc: '{}', name: 'RDC', render: null, markers: [] })).toBe(true)
    expect(isDashcadMessage({ dash4: 1, type: 'save', doc: 3, name: 'RDC', markers: [] })).toBe(false)
    expect(isDashcadMessage({ dash4: 1, type: 'pick-equipment', index: 2, code: 'BUL', tag: 'CAM-1', current: null })).toBe(true)
    expect(isDashcadMessage({ dash4: 1, type: 'pick-equipment', index: 'x' })).toBe(false)
    expect(isDashcadMessage({ dash4: 1, type: 'open' })).toBe(false)
    expect(isDashcadMessage({ type: 'ready' })).toBe(false)
    expect(isDashcadMessage(null)).toBe(false)
  })

  it('liste les équipements du chantier par système', () => {
    const list = dashcadEquipment([
      { name: 'Vidéo', equipment: [{ id: 2, name: 'Caméra parking', article_id: 9 }, { id: 1, name: 'Caméra entrée', article_id: null }] as never },
      { name: 'Alarme', equipment: [{ id: 3, name: 'Centrale', article_id: null }] as never },
      { name: 'Vide' },
    ])
    expect(list.map((e) => e.id)).toEqual([3, 1, 2])
    expect(list[2]).toEqual({ id: 2, label: 'Caméra parking', article_id: 9, system: 'Vidéo' })
    expect(filterDashcadEquipment(list, 'camera ENT').map((e) => e.id)).toEqual([1])
    expect(filterDashcadEquipment(list, 'alarme').map((e) => e.id)).toEqual([3])
    expect(filterDashcadEquipment(list, '  ')).toHaveLength(3)
  })

  it('donne la taille d’un projet', () => {
    expect(dashcadSize('{}')).toBe('2 o')
    expect(dashcadSize('x'.repeat(2048))).toBe('2 Ko')
    expect(dashcadSize('x'.repeat(1258291))).toBe('1,2 Mo')
  })
})
