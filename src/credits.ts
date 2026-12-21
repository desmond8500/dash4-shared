import type { PlanIcon } from './types.js'

/** Site de Flaticon, à citer avec l'auteur des icônes qui en viennent (licence gratuite). */
export const FLATICON_URL = 'https://www.flaticon.com'

/**
 * Crédits des icônes des plans : un par auteur ou source (sans doublon ni casse), avec les icônes concernées,
 * dans l'ordre alphabétique. Les icônes sans crédit (symboles intégrés, pictogrammes de Dash4) ne figurent pas.
 */
export function planIconCredits(icons: readonly Pick<PlanIcon, 'name' | 'credit'>[]): { credit: string; icons: string[] }[] {
  const byKey = new Map<string, { credit: string; icons: string[] }>()
  for (const icon of icons) {
    const credit = icon.credit?.trim().replace(/\s+/g, ' ')
    if (!credit) continue
    const key = credit.toLowerCase()
    const entry = byKey.get(key) ?? { credit, icons: [] }
    if (!entry.icons.includes(icon.name)) entry.icons.push(icon.name)
    byKey.set(key, entry)
  }
  return [...byKey.values()]
    .map((e) => ({ ...e, icons: e.icons.sort((a, b) => a.localeCompare(b, 'fr')) }))
    .sort((a, b) => a.credit.localeCompare(b.credit, 'fr'))
}
