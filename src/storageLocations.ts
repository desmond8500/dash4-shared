import type { StorageLocation } from './types.js'

/**
 * Arbre des emplacements (liste plate de l'API, avec `parent_id`) : utilitaires d'affichage et de choix.
 */

/** L'emplacement et tous ses sous-emplacements, à tous les niveaux. */
export function locationDescendantIds(locations: Array<Pick<StorageLocation, 'id' | 'parent_id'>>, id: number): number[] {
  const out = new Set<number>()
  const queue = [id]
  while (queue.length) {
    const current = queue.shift()!
    if (out.has(current)) continue
    out.add(current)
    for (const l of locations) if (l.parent_id === current) queue.push(l.id)
  }
  return [...out]
}

/** Parents possibles d'un emplacement : tous sauf lui-même et ses sous-emplacements (pas de boucle). */
export function possibleParents<T extends Pick<StorageLocation, 'id' | 'parent_id'>>(locations: T[], id: number | null): T[] {
  if (id === null) return locations
  const excluded = new Set(locationDescendantIds(locations, id))
  return locations.filter((l) => !excluded.has(l.id))
}

/** Libellé d'un emplacement dans une liste : chemin complet (ou nom, à défaut). */
export function locationLabel(l: { name: string; path?: string | null } | null | undefined): string {
  return l ? (l.path || l.name) : ''
}

/** Garde les emplacements dont le chemin ou le code correspond, avec leurs parents pour garder l'arbre lisible. */
export function filterLocationTree<T extends Pick<StorageLocation, 'id' | 'parent_id' | 'path' | 'code'>>(locations: T[], query: string): T[] {
  const q = query.trim().toLowerCase()
  if (!q) return locations
  const byId = new Map(locations.map((l) => [l.id, l]))
  const keep = new Set<number>()
  for (const l of locations) {
    if (!l.path.toLowerCase().includes(q) && l.code?.toLowerCase() !== q) continue
    for (let cur: T | undefined = l; cur && !keep.has(cur.id); cur = cur.parent_id !== null ? byId.get(cur.parent_id) : undefined) keep.add(cur.id)
  }
  return locations.filter((l) => keep.has(l.id))
}
