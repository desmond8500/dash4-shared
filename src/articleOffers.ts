/** Aides d'affichage des offres fournisseurs d'un article. */

/** Un prix de plus de 6 mois est à vérifier auprès du fournisseur. */
export const STALE_PRICE_DAYS = 180

/** Écart d'un prix par rapport au prix de référence (le principal), en % arrondi ; null si l'un des deux manque. */
export function offerGap(price: number | null | undefined, reference: number | null | undefined): number | null {
  if (price == null || reference == null || reference <= 0) return null
  return Math.round(((price - reference) / reference) * 100)
}

/** Prix daté de plus de `STALE_PRICE_DAYS` jours (ou sans date). */
export function isPriceStale(date: string | null | undefined, now: Date = new Date()): boolean {
  if (!date) return true
  const at = new Date(`${date.slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(at.getTime())) return true
  return (now.getTime() - at.getTime()) / 86_400_000 > STALE_PRICE_DAYS
}

/** Offre active la moins chère (prix connu), ou null. */
export function cheapestOffer<T extends { unit_cost?: number | null; is_active: boolean }>(offers: T[]): T | null {
  return offers
    .filter((o) => o.is_active && o.unit_cost != null && o.unit_cost > 0)
    .reduce<T | null>((best, o) => (best === null || (o.unit_cost as number) < (best.unit_cost as number) ? o : best), null)
}
