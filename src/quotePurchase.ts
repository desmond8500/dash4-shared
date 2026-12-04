import type { Quote, QuoteLine, QuotePurchasePayload, QuotePurchases } from './types.js'

/** Ligne du devis proposée à la commande. */
export interface QuotePurchaseRow {
  line: QuoteLine
  /** Déjà commandé (achats non annulés). */
  ordered: number
  /** Reste à commander (jamais négatif). */
  remaining: number
  selected: boolean
  /** Quantité à commander, le reste par défaut. */
  quantity: number
}

export interface QuotePurchaseSection {
  sectionId: number
  title: string
  rows: QuotePurchaseRow[]
}

const round = (n: number) => Math.round(n * 100) / 100

/**
 * Lignes d'un devis à commander, par section : tout sauf les forfaits (main-d'œuvre).
 * Sont cochées d'office les lignes qui ont encore une quantité à commander.
 */
export function quotePurchasePlan(quote: Pick<Quote, 'sections'>, purchases: Pick<QuotePurchases, 'ordered'> | null = null): QuotePurchaseSection[] {
  return (quote.sections ?? [])
    .map((section) => ({
      sectionId: section.id,
      title: section.title,
      rows: section.lines
        .filter((line) => line.category.value !== 'service' && line.quantity > 0)
        .map((line) => {
          const ordered = round(purchases?.ordered[String(line.id)] ?? 0)
          const remaining = Math.max(0, round(line.quantity - ordered))
          return { line, ordered, remaining, selected: remaining > 0, quantity: remaining || line.quantity }
        }),
    }))
    .filter((s) => s.rows.length > 0)
}

/** Lignes cochées avec une quantité positive, prêtes à envoyer. */
export function quotePurchaseLines(plan: QuotePurchaseSection[]): QuotePurchasePayload['lines'] {
  return plan.flatMap((s) => s.rows.filter((r) => r.selected && r.quantity > 0).map((r) => ({ quote_line_id: r.line.id, quantity: round(r.quantity) })))
}
