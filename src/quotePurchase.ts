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

/** Ligne du devis sans fournisseur : non commandée, signalée. */
export interface QuotePurchaseMissing {
  line: QuoteLine
  sectionTitle: string
  reason: 'no_article' | 'no_provider'
  label: string
}

export interface QuotePurchaseProviderGroup {
  provider: { id: number; name: string }
  rows: QuotePurchaseRow[]
}

const MISSING_LABELS: Record<QuotePurchaseMissing['reason'], string> = {
  no_article: 'non liée au stock',
  no_provider: 'article sans fournisseur',
}

/**
 * Lignes à commander réparties par fournisseur de l'article (fournisseurs par ordre alphabétique),
 * sans les forfaits ; les lignes sans fournisseur sont mises à part pour être signalées.
 */
export function quotePurchaseByProvider(
  quote: Pick<Quote, 'sections'>,
  purchases: Pick<QuotePurchases, 'ordered' | 'providers'>,
): { groups: QuotePurchaseProviderGroup[]; missing: QuotePurchaseMissing[] } {
  const groups = new Map<number, QuotePurchaseProviderGroup>()
  const missing: QuotePurchaseMissing[] = []
  for (const section of quotePurchasePlan(quote, purchases)) {
    for (const row of section.rows) {
      const info = purchases.providers[String(row.line.id)]
      if (info?.provider) {
        const group = groups.get(info.provider.id) ?? { provider: info.provider, rows: [] }
        group.rows.push(row)
        groups.set(info.provider.id, group)
      } else {
        const reason = info?.missing ?? 'no_article'
        missing.push({ line: row.line, sectionTitle: section.title, reason, label: MISSING_LABELS[reason] })
      }
    }
  }
  return { groups: [...groups.values()].sort((a, b) => a.provider.name.localeCompare(b.provider.name, 'fr')), missing }
}

/** Lignes cochées des groupes de fournisseurs, avec une quantité positive. */
export function quotePurchaseProviderLines(groups: QuotePurchaseProviderGroup[]): QuotePurchasePayload['lines'] {
  return quotePurchaseLines(groups.map((g) => ({ sectionId: g.provider.id, title: g.provider.name, rows: g.rows })))
}
