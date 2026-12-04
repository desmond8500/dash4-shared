import { describe, expect, it } from 'vitest'
import { quotePurchaseLines, quotePurchasePlan, type Quote, type QuoteLine, type QuoteLineCategory } from '../src'

const line = (id: number, quantity: number, category: QuoteLineCategory = 'device'): QuoteLine =>
  ({ id, quote_section_id: 1, position: id, source_quote_id: null, article_id: null, designation: `L${id}`, reference: null, comment: null, show_in_quantities: true, category: { value: category, label: category }, unit: null, quantity }) as QuoteLine

const quote = {
  sections: [
    { id: 1, title: 'Vidéo', position: 0, is_visible: true, proposal: null, lines: [line(1, 4), line(2, 150, 'cable'), line(3, 1, 'service')] },
    { id: 2, title: 'Main-d\'œuvre', position: 1, is_visible: true, proposal: null, lines: [line(4, 2, 'service')] },
  ],
} as Pick<Quote, 'sections'>

describe('commande depuis un devis', () => {
  it('propose le matériel par section, sans les forfaits, avec le reste à commander', () => {
    const plan = quotePurchasePlan(quote, { ordered: { '1': 4, '2': 100 } })

    expect(plan).toHaveLength(1)
    expect(plan[0]?.rows.map((r) => [r.line.id, r.ordered, r.remaining, r.selected, r.quantity])).toEqual([
      [1, 4, 0, false, 4],
      [2, 100, 50, true, 50],
    ])
  })

  it('sans achat, tout est à commander', () => {
    expect(quotePurchasePlan(quote)[0]?.rows.every((r) => r.selected && r.remaining === r.line.quantity)).toBe(true)
  })

  it('envoie les lignes cochées avec une quantité positive', () => {
    const plan = quotePurchasePlan(quote)
    plan[0]!.rows[1]!.quantity = 0
    expect(quotePurchaseLines(plan)).toEqual([{ quote_line_id: 1, quantity: 4 }])
  })
})
