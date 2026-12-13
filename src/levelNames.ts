/**
 * Niveaux d'un bâtiment générés d'un coup (aperçu ; l'API applique la même logique, `LevelNames`).
 * Style court : SS2, SS1, RDC, R+1, Terrasse — style long : Sous-sol 2, Rez-de-chaussée, 1er étage, Toiture-terrasse.
 */
export type LevelNameStyle = 'short' | 'long'

export interface LevelGeneration {
  basements: number
  ground: boolean
  floors: number
  roof: boolean
  style: LevelNameStyle
}

export const MAX_BASEMENTS = 10
export const MAX_FLOORS = 80

/** Du plus bas au plus haut. */
export function levelNames(g: LevelGeneration): string[] {
  const long = g.style === 'long'
  const names: string[] = []
  for (let i = Math.min(g.basements, MAX_BASEMENTS); i >= 1; i--) names.push(long ? `Sous-sol ${i}` : `SS${i}`)
  if (g.ground) names.push(long ? 'Rez-de-chaussée' : 'RDC')
  for (let i = 1; i <= Math.min(g.floors, MAX_FLOORS); i++) names.push(long ? (i === 1 ? '1er étage' : `${i}e étage`) : `R+${i}`)
  if (g.roof) names.push(long ? 'Toiture-terrasse' : 'Terrasse')
  return names
}

/** Niveaux qui seront vraiment créés (ceux qui existent déjà, même nom, sont gardés tels quels). */
export function newLevelNames(g: LevelGeneration, existing: string[]): string[] {
  const known = new Set(existing.map((n) => n.trim().toLowerCase()))
  return levelNames(g).filter((n) => !known.has(n.toLowerCase()))
}
