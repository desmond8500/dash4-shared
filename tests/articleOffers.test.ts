import { describe, expect, it } from 'vitest'
import { cheapestOffer, isPriceStale, offerGap } from '../src/articleOffers'

describe('offres fournisseurs', () => {
  it("calcule l'écart au prix du principal", () => {
    expect(offerGap(38000, 40000)).toBe(-5)
    expect(offerGap(45000, 40000)).toBe(13)
    expect(offerGap(40000, 40000)).toBe(0)
    expect(offerGap(null, 40000)).toBeNull()
    expect(offerGap(1000, 0)).toBeNull()
  })

  it('repère les prix de plus de six mois', () => {
    const now = new Date('2026-12-27T12:00:00Z')
    expect(isPriceStale('2026-12-01', now)).toBe(false)
    expect(isPriceStale('2026-07-10', now)).toBe(false)
    expect(isPriceStale('2026-06-01', now)).toBe(true)
    expect(isPriceStale(null, now)).toBe(true)
    expect(isPriceStale('pas une date', now)).toBe(true)
  })

  it('trouve l’offre active la moins chère', () => {
    const offers = [
      { id: 1, unit_cost: 40000, is_active: true },
      { id: 2, unit_cost: 35000, is_active: false },
      { id: 3, unit_cost: 38000, is_active: true },
      { id: 4, unit_cost: null, is_active: true },
    ]
    expect(cheapestOffer(offers)?.id).toBe(3)
    expect(cheapestOffer([])).toBeNull()
  })
})
