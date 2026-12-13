import { describe, expect, it } from 'vitest'
import { EXTINGUISHERS, FIRE_CLASSES, extinguishersFor, practicalTool } from '../src/index.js'

describe('extincteurs', () => {
  it('donne un avis pour chaque extincteur et chaque classe de feu', () => {
    for (const e of EXTINGUISHERS) for (const c of FIRE_CLASSES) expect(['yes', 'limited', 'no']).toContain(e.fit[c.key])
    expect(practicalTool('extincteurs')?.name).toBe('Choisir un extincteur')
  })

  it("met les extincteurs adaptés d'abord", () => {
    const electric = extinguishersFor('electrique')
    expect(electric.filter((x) => x.fit === 'yes').map((x) => x.extinguisher.key)).toEqual(['co2', 'poudre-abc'])
    expect(electric[2]!.fit).toBe('limited')
    expect(electric[2]!.note).toContain('1000 V')
    expect(extinguishersFor('F')[0]!.extinguisher.key).toBe('classe-f')
    expect(extinguishersFor('D').filter((x) => x.fit !== 'no').map((x) => x.extinguisher.key)).toEqual(['poudre-d'])
  })
})
