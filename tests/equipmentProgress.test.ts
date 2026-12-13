import { describe, expect, it } from 'vitest'
import { equipmentProgress } from '../src/index.js'

describe("avancement depuis l'état des équipements", () => {
  it('pondère par la quantité et ignore les équipements déposés', () => {
    expect(equipmentProgress([{ status: 'installed', quantity: 4 }, { status: 'planned', quantity: 1 }])).toBe(48)
    expect(equipmentProgress([{ status: { value: 'commissioned' }, quantity: 4 }, { status: 'removed', quantity: 1 }])).toBe(100)
    expect(equipmentProgress([{ status: 'faulty' }])).toBe(60)
    expect(equipmentProgress([{ status: 'removed' }])).toBeNull()
    expect(equipmentProgress([])).toBeNull()
  })
})
