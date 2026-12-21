import { describe, expect, it } from 'vitest'
import { planIconCredits } from '../src/index.js'

describe('crédits des icônes des plans', () => {
  it('regroupe par auteur, sans doublon, et ignore les icônes sans crédit', () => {
    expect(
      planIconCredits([
        { name: 'Extincteur', credit: 'Freepik — Flaticon' },
        { name: 'Caméra', credit: ' freepik  — flaticon ' },
        { name: 'Caméra', credit: 'Freepik — Flaticon' },
        { name: 'RIA', credit: 'Smashicons — Flaticon' },
        { name: 'DOF', credit: null },
        { name: 'DM', credit: '  ' },
      ]),
    ).toEqual([
      { credit: 'Freepik — Flaticon', icons: ['Caméra', 'Extincteur'] },
      { credit: 'Smashicons — Flaticon', icons: ['RIA'] },
    ])
    expect(planIconCredits([])).toEqual([])
  })
})
