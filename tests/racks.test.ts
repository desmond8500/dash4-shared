import { describe, expect, it } from 'vitest'
import { rackConflict, rackFirstFreeSlot, rackFreeUnits, rackItemName, rackTextColor, type RackItem } from '../src/index.js'

const item = (id: number, position_u: number, height_u: number, face: 'front' | 'rear' = 'front', type: RackItem['type'] = 'server'): RackItem => ({
  id, client_uuid: null, type, label: null, position_u, height_u, face, color: null, notes: null, equipment_id: null,
})
const rack = { height_u: 12, items: [item(1, 12, 1, 'front', 'patch_panel'), item(2, 8, 2), item(3, 8, 2, 'rear')] }

describe('baies', () => {
  it('détecte les chevauchements, le haut et le bas', () => {
    expect(rackConflict(rack, 9, 1, 'front')).toMatchObject({ id: 2 })
    expect(rackConflict(rack, 10, 2, 'front')).toBeNull()
    expect(rackConflict(rack, 11, 2, 'front')).toMatchObject({ id: 1 })
    expect(rackConflict(rack, 12, 2, 'rear')).toBe('top')
    expect(rackConflict(rack, 0, 1, 'rear')).toBe('bottom')
    expect(rackConflict(rack, 8, 2, 'front', 2)).toBeNull()
  })

  it('compte la place libre et propose une position', () => {
    expect(rackFreeUnits(rack)).toBe(9)
    expect(rackFirstFreeSlot(rack, 2)).toBe(10)
    expect(rackFirstFreeSlot(rack, 13)).toBeNull()
    expect(rackItemName(item(4, 1, 1, 'front', 'ups'))).toBe('Onduleur')
    expect(rackTextColor('#d1d5db')).toBe('#111827')
    expect(rackTextColor('#1f2937')).toBe('#ffffff')
  })
})
